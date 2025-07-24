import mongoose from "mongoose";

const settingSchema = new mongoose.Schema({
    key: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true
    },
    value: { 
        type: mongoose.Schema.Types.Mixed, 
        required: true 
    },
    type: {
        type: String,
        enum: ['string', 'number', 'boolean', 'json', 'array'],
        default: 'string'
    },
    category: {
        type: String,
        required: true,
        default: 'general'
    },
    displayName: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    isProtected: {
        type: Boolean,
        default: false
    },
    updatedBy: {
        type: String,
        required: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Indexes for efficient lookup
settingSchema.index({ key: 1 });
settingSchema.index({ category: 1 });

// Static method to get setting by key
settingSchema.statics.getByKey = async function(key) {
    const setting = await this.findOne({ key });
    return setting ? setting.value : null;
};

// Static method to get GST settings
settingSchema.statics.getGSTSettings = async function() {
    const gstSettings = await this.find({ category: 'tax' });
    
    // Convert to a more usable format
    const formattedSettings = {};
    gstSettings.forEach(setting => {
        formattedSettings[setting.key] = setting.value;
    });
    
    return formattedSettings;
};

const Setting = mongoose.models.setting || mongoose.model('setting', settingSchema);

export default Setting; 