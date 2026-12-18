
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    console.log("AUTH MIDDLEWARE REACHED");

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("NO BEARER TOKEN FOUND");

      return res.status(401).json({
        message: "Access denied. No token provided."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;

    console.log("AUTHENTICATED USER ID:", req.user.userId);
    console.log("AUTHENTICATED USER ROLE:", req.user.role);

    next();

  } catch (error) {
    console.log("AUTHENTICATION ERROR:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

module.exports = protect;
