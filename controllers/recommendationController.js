const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const User = require('../models/User');

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 24;
const TAG_SCORE = 3;
const VIEW_SCORE_CAP = 5;
const HISTORY_LIMIT = 50;

const popularVendors = (limit) => Vendor.find().sort('-totalSales').limit(limit);

const addScore = (scores, vendor, points) => {
  if (points <= 0) return;
  const key = String(vendor._id);
  const existing = scores.get(key);
  if (existing) existing.score += points;
  else scores.set(key, { vendor, score: points });
};

// Cold-start recommendation engine: tags + browsing history, popularity as fallback.
const getRecommendations = async (req, res) => {
  try {
    const requested = parseInt(req.query.limit, 10);
    const limit = Math.min(Number.isNaN(requested) ? DEFAULT_LIMIT : requested, MAX_LIMIT);

    const user = req.user
      ? await User.findById(req.user._id).select('onboardingTags viewHistory')
      : null;

    const tags = user?.onboardingTags ?? [];
    const history = user?.viewHistory ?? [];

    // Layer 3: no user, no tags and no browsing history -> most popular shops.
    if (!tags.length && !history.length) {
      return res.json({ vendors: await popularVendors(limit), strategy: 'popular', fallback: true });
    }

    // Layer 2 data: views per category, capped.
    const viewScores = new Map();
    history.forEach((entry) => {
      if (!entry.category) return;
      const current = viewScores.get(entry.category) ?? 0;
      viewScores.set(entry.category, Math.min(current + 1, VIEW_SCORE_CAP));
    });

    const scores = new Map();

    // Layer 1: onboarding tags -> +3 per matching tag.
    if (tags.length) {
      const tagMatches = await Vendor.find({ category: { $in: tags } });
      tagMatches.forEach((vendor) => {
        const matches = tags.filter((tag) => tag === vendor.category).length;
        addScore(scores, vendor, matches * TAG_SCORE);
      });
    }

    // Layer 2: behavioural categories -> +1 per view (capped at 5).
    const behaviouralCategories = [...viewScores.keys()];
    if (behaviouralCategories.length) {
      const viewed = await Vendor.find({ category: { $in: behaviouralCategories } });
      viewed.forEach((vendor) => addScore(scores, vendor, viewScores.get(vendor.category) ?? 0));
    }

    const ranked = [...scores.values()].sort((a, b) => b.score - a.score);

    // Never return a short list: top up with popular shops not already scored.
    if (ranked.length < limit) {
      const popular = await popularVendors(limit * 2);
      popular.forEach((vendor) => {
        if (!scores.has(String(vendor._id))) ranked.push({ vendor, score: 0 });
      });
    }

    return res.json({
      vendors: ranked.slice(0, limit).map((entry) => entry.vendor),
      strategy: tags.length ? 'personalised' : 'behavioural',
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Records a vendor view for the signed-in user, keeping only the last 50.
const trackView = async (req, res) => {
  try {
    const { vendorId, category } = req.body;
    if (!vendorId || !mongoose.isValidObjectId(vendorId)) {
      return res.status(400).json({ message: 'A valid vendorId is required' });
    }

    const vendor = await Vendor.findById(vendorId).select('category');
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });

    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        viewHistory: {
          $each: [{ vendorId: vendor._id, category: category || vendor.category }],
          $slice: -HISTORY_LIMIT,
        },
      },
    });

    return res.json({ message: 'View tracked' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { getRecommendations, trackView };
