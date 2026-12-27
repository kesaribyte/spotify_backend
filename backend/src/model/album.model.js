const mongoose = require("mongoose");

const albumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Album title is required"],
        trim: true,
        minlength: [2, "Album title must be at least 2 characters"]
    },

    musics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "music"
    }],

    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    }
}, {
    timestamps: true
});

const albumModel = mongoose.model("album", albumSchema);

module.exports = albumModel;