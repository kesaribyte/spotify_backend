
const mongoose = require("mongoose");

const musicModel = require("../model/music.model");
const albumModel = require("../model/album.model");
const { uploadFile } = require("../services/storage.service");

async function createMusic(req, res, next) {
    try {
        const { title } = req.body || {};
        const file = req.file;

        if (typeof title !== "string" || !title.trim() || !file) {
            return res.status(400).json({
                message: "Title and music file are required"
            });
        }

        if (!file.mimetype || !file.mimetype.startsWith("audio/")) {
            return res.status(400).json({
                message: "Please upload a valid audio file"
            });
        }

        const result = await uploadFile(
            file.buffer.toString("base64")
        );

        const music = await musicModel.create({
            uri: result.url,
            title: title.trim(),
            artist: req.user.id
        });

        return res.status(201).json({
            message: "Music created successfully",
            music: {
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist
            }
        });
    } catch (error) {
        return next(error);
    }
}

async function createAlbum(req, res, next) {
    try {
        const { title, musics = [] } = req.body || {};

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Album title is required"
            });
        }

        if (!Array.isArray(musics)) {
            return res.status(400).json({
                message: "Musics must be an array"
            });
        }

        const songIds = [...new Set(musics)];

        if (!songIds.every(id => mongoose.isValidObjectId(id))) {
            return res.status(400).json({
                message: "One or more song IDs are invalid"
            });
        }

        if (songIds.length > 0) {
            const songs = await musicModel.find({
                _id: { $in: songIds },
                artist: req.user.id
            });

            if (songs.length !== songIds.length) {
                return res.status(400).json({
                    message: "One or more songs are invalid or do not belong to you"
                });
            }
        }

        const album = await albumModel.create({
            title: title.trim(),
            artist: req.user.id,
            musics: songIds
        });

        return res.status(201).json({
            message: "Album created successfully",
            album
        });
    } catch (error) {
        return next(error);
    }
}

async function addSongsToAlbum(req, res, next) {
    try {
        const { albumId } = req.params;
        const { musics } = req.body || {};

        if (!mongoose.isValidObjectId(albumId)) {
            return res.status(400).json({
                message: "Invalid album ID"
            });
        }

        if (!Array.isArray(musics) || musics.length === 0) {
            return res.status(400).json({
                message: "Select at least one song"
            });
        }

        const songIds = [...new Set(musics)];

        if (!songIds.every(id => mongoose.isValidObjectId(id))) {
            return res.status(400).json({
                message: "One or more song IDs are invalid"
            });
        }

        const album = await albumModel.findOne({
            _id: albumId,
            artist: req.user.id
        });

        if (!album) {
            return res.status(404).json({
                message: "Album not found"
            });
        }

        const songs = await musicModel.find({
            _id: { $in: songIds },
            artist: req.user.id
        });

        if (songs.length !== songIds.length) {
            return res.status(400).json({
                message: "One or more songs are invalid or do not belong to you"
            });
        }

        const updatedAlbum = await albumModel.findByIdAndUpdate(
            albumId,
            {
                $addToSet: {
                    musics: { $each: songIds }
                }
            },
            { new: true }
        ).populate("musics");

        return res.status(200).json({
            message: "Songs added successfully",
            album: updatedAlbum
        });
    } catch (error) {
        return next(error);
    }
}

async function getAllMusics(req, res, next) {
    try {
        const musics = await musicModel
            .find()
            .populate("artist", "username email");

        return res.status(200).json({
            message: "Musics fetched successfully",
            musics
        });
    } catch (error) {
        return next(error);
    }
}

async function getArtistMusics(req, res, next) {
    try {
        const musics = await musicModel
            .find({ artist: req.user.id })
            .populate("artist", "username email");

        return res.status(200).json({
            message: "Artist music fetched successfully",
            musics
        });
    } catch (error) {
        return next(error);
    }
}

async function getAllAlbums(req, res, next) {
    try {
        const albums = await albumModel
            .find()
            .select("title artist")
            .populate("artist", "username email");

        return res.status(200).json({
            message: "Albums fetched successfully",
            albums
        });
    } catch (error) {
        return next(error);
    }
}

async function getAlbumById(req, res, next) {
    try {
        const { albumId } = req.params;

        if (!mongoose.isValidObjectId(albumId)) {
            return res.status(400).json({
                message: "Invalid album ID"
            });
        }

        const album = await albumModel
            .findById(albumId)
            .populate("artist", "username email")
            .populate("musics");

        if (!album) {
            return res.status(404).json({
                message: "Album not found"
            });
        }

        return res.status(200).json({
            message: "Album fetched successfully",
            album
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    createMusic,
    createAlbum,
    addSongsToAlbum,
    getAllMusics,
    getArtistMusics,
    getAllAlbums,
    getAlbumById
};
