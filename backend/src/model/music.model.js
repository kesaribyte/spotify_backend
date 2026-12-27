const mongoose = require("mongoose");

const musicSchema = new mongoose.Schema({
    uri: {
        type: String,
        required: [true, "Music URL is required"],
        trim: true
    },

    title: {
        type: String,
        required: [true, "Music title is required"],
        trim: true,
        minlength: [2, "Music title must be at least 2 characters"]
    },

    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: [true, "Artist is required"]
    }
}, {
    timestamps: true
});

const musicModel = mongoose.model("music", musicSchema);

module.exports = musicModel;