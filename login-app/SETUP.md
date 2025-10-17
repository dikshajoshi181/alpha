# Firebase Authentication App

A complete React application with Firebase authentication featuring login, signup, and dashboard functionality.

## Features

- **Signup**: Users can register with name, email, password, and username
- **Login**: Users can login using either email or username with password
- **Dashboard**: Protected dashboard page for authenticated users
- **Authentication Protection**: Automatic redirect based on authentication status
- **Responsive Design**: Beautiful, modern UI that works on all devices

## Setup Instructions

### 1. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable "Email/Password" provider
4. Enable Firestore Database:
   - Go to Firestore Database
   - Create database in test mode
5. Get your Firebase config:
   - Go to Project Settings > General
   - Scroll down to "Your apps" section
   - Click on the web app icon or add a new web app
   - Copy the Firebase configuration object

### 2. Update Firebase Configuration

Replace the placeholder configuration in `src/firebase.ts` with your actual Firebase config:

```typescript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-actual-sender-id",
  appId: "your-actual-app-id"
};
```

### 3. Install Dependencies

```bash
cd login-app
npm install
```

### 4. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── Login.tsx          # Login component
│   ├── Signup.tsx         # Signup component
│   ├── Dashboard.tsx      # Dashboard component
│   ├── Auth.css           # Authentication styles
│   └── Dashboard.css      # Dashboard styles
├── contexts/
│   └── AuthContext.tsx    # Authentication context
├── firebase.ts            # Firebase configuration
├── App.tsx                # Main app with routing
├── main.tsx               # App entry point
└── index.css              # Global styles
```

## Authentication Flow

1. **Signup**: Users provide name, email, password, and username
2. **Username Validation**: System checks if username is already taken
3. **Account Creation**: Firebase creates user account and stores additional data in Firestore
4. **Login**: Users can login with email or username
5. **Dashboard Access**: Authenticated users are redirected to dashboard
6. **Logout**: Users can logout and are redirected to login page

## Security Features

- Password validation (minimum 6 characters)
- Username uniqueness validation
- Protected routes (dashboard only accessible when logged in)
- Automatic session management
- Secure Firebase authentication

## Firestore Collections

The app uses the following Firestore collections:

- `users`: Stores user profile data (name, email, username, createdAt)
- Username lookup is performed using Firestore queries

## Customization

You can customize the application by:

1. Modifying the styling in CSS files
2. Adding more fields to the signup form
3. Extending the dashboard with additional features
4. Adding more authentication providers (Google, Facebook, etc.)

## Troubleshooting

### Common Issues

1. **Firebase config not working**: Make sure you've replaced the placeholder config with your actual Firebase configuration
2. **Authentication not working**: Ensure Email/Password provider is enabled in Firebase Console
3. **Firestore errors**: Make sure Firestore Database is created and rules allow read/write access

### Firebase Rules

For development, you can use these Firestore rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Note**: These rules allow any authenticated user to read/write any document. For production, implement more restrictive rules based on your requirements.
