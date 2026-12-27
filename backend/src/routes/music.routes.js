
const express = require("express");
const multer = require("multer");

const musicController = require("../controllers/music.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 20 * 1024 * 1024
    }
});

// Artist-only routes
router.post(
    "/upload",
    authMiddleware.authArtist,
    upload.single("music"),
    musicController.createMusic
);

router.post(
    "/album",
    authMiddleware.authArtist,
    musicController.createAlbum
);

router.patch(
    "/albums/:albumId/songs",
    authMiddleware.authArtist,
    musicController.addSongsToAlbum
);

router.get(
    "/my-music",
    authMiddleware.authArtist,
    musicController.getArtistMusics
);

// Logged-in users can view music
router.get(
    "/",
    authMiddleware.authMiddleware,
    musicController.getAllMusics
);

router.get(
    "/albums",
    authMiddleware.authMiddleware,
    musicController.getAllAlbums
);

router.get(
    "/albums/:albumId",
    authMiddleware.authMiddleware,
    musicController.getAlbumById
);

module.exports = router;
