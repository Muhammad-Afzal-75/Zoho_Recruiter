// config/passport.js
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';
import User from '../models/User.js';
import { getNextOrgId } from '../utils/orgUtils.js';
import fetch from 'node-fetch';

// ---------------- Google Strategy ----------------
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
        new GoogleStrategy(
            {
                clientID: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                callbackURL: 'http://localhost:5000/api/auth/google/callback',
            },
            async (accessToken, refreshToken, profile, done) => {
                try {
                    console.log('Google Profile:', profile); // Log profile for debugging

                    // Check if user exists
                    let user = await User.findOne({ email: profile.emails[0].value });

                    if (user) {
                        return done(null, user);
                    }

                    // Create new user
                    user = await User.create({
                        name: profile.displayName,
                        email: profile.emails[0].value,
                        password: 'google-oauth-secure-' + Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8), // Stronger dummy password
                        hiringAs: 'Staffing Agency', // Default, maybe ask user later?
                        phoneNumber: '0000000000', // Placeholder
                        agreedToTerms: true,
                        isSocialLogin: true,
                        orgId: await getNextOrgId()
                    });

                    console.log('New Google User Created:', user.email);
                    done(null, user);
                } catch (err) {
                    console.error('Google Strategy Error:', err);
                    done(err, null);
                }
            }
        )
    );
} else {
    console.warn('Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable Google login.');
}

// ---------------- LinkedIn Strategy ----------------
if (process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET) {
    const linkedInStrategy = new LinkedInStrategy(
        {
            clientID: process.env.LINKEDIN_CLIENT_ID,
            clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
            callbackURL: 'http://localhost:5000/api/auth/linkedin/callback',
            scope: ['openid', 'profile', 'email'],
            state: true
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                console.log('LinkedIn Profile Received:', profile);

                // For OIDC, email is usually directly available in the profile
                const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;

                if (!email) {
                    return done(new Error('No email found from LinkedIn OpenID Connect'), null);
                }

                let user = await User.findOne({ email });

                if (!user) {
                    user = await User.create({
                        name: profile.displayName,
                        email: email,
                        password: 'social-login-dummy-password-' + Math.random().toString(36),
                        hiringAs: 'Staffing Agency',
                        phoneNumber: '0000000000',
                        agreedToTerms: true,
                        isSocialLogin: true,
                        orgId: await getNextOrgId()
                    });
                    console.log('New LinkedIn User Created:', user.email);
                }

                return done(null, user);
            } catch (err) {
                console.error('LinkedIn Strategy Error Detail:', err);
                return done(err, null);
            }
        }
    );

    // Override userProfile to support OIDC correctly using node-fetch
    linkedInStrategy.userProfile = async function (accessToken, done) {
        try {
            const response = await fetch('https://api.linkedin.com/v2/userinfo', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (!response.ok) {
                const errorBody = await response.text();
                console.error('----------------------------------------------------');
                console.error('LINKEDIN PROFILE FETCH ERROR');
                console.error('Status:', response.status);
                console.error('Response Body:', errorBody);
                console.error('Access Token used:', accessToken);
                console.error('----------------------------------------------------');
                return done(new Error(`Failed to fetch user profile: ${response.status} ${response.statusText}`));
            }

            const json = await response.json();

            const profile = {
                provider: 'linkedin',
                id: json.sub,
                displayName: json.name,
                name: {
                    givenName: json.given_name,
                    familyName: json.family_name
                },
                emails: [{ value: json.email }],
                photos: [{ value: json.picture }],
                _raw: JSON.stringify(json),
                _json: json
            };

            done(null, profile);
        } catch (error) {
            console.error('LinkedIn Profile Code Error:', error);
            done(error);
        }
    };

    passport.use(linkedInStrategy);
} else {
    console.warn('LinkedIn OAuth not configured. Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in .env to enable LinkedIn login.');
}

// ---------------- JWT-Based Setup ----------------
passport.serializeUser((user, done) => {
    done(null, user.id || user._id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

export default passport;
