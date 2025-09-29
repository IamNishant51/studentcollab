const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");
const { generateToken } = require("../utils/tokenUtils");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        let user = await User.findOne({ email });
        if (!user) {
          user = new User({
            username: profile.displayName,
            email,
            profilePic: profile.photos[0].value,
            googleId: profile.id,
          });
          await user.save();
        }
        // Attach JWT token to user object for redirect
        user.token = generateToken(user._id);
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Required for passport, but not used (no sessions)
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));
