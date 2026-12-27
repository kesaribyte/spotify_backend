const express = require("express");

const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.get(
    "/users",
    authMiddleware.authAdmin,
    adminController.getAllUsers
);

router.patch(
    "/users/:userId/role",
    authMiddleware.authAdmin,
    adminController.updateUserRole
);

module.exports = router;