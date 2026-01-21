const mongoose = require('mongoose');

const websiteVisitSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  ipAddress: {
    type: String,
    required: true,
  }
});

// Indexing for faster queries
websiteVisitSchema.index({ timestamp: -1 });
websiteVisitSchema.index({ ipAddress: 1 });

module.exports = mongoose.model('WebsiteVisit', websiteVisitSchema);