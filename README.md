# FilmFlix

Movie storage app: search movies via [TMDB](https://www.themoviedb.org/), watch trailers, browse cast and save titles to a personal wishlist synced with Firebase.

## Features

- **Discover** – trending movies of the week, debounced search (shareable `?q=` URL), "Load more" pagination.
- **Movie details** – modal with backdrop, trailer, cast, director and similar movies; linkable via `?movie=<id>`, closes with Esc / click outside / browser back.
- **Accounts** – sign up (name, email, password), log in, password reset, session persisted by Firebase Auth.
- **Wishlist** – per-user, real-time (Firestore), "watched" tracking with progress bar, filters and sorting.

## Stack

React 18 · Vite 6 · Tailwind CSS 4 · React Router 6 · Firebase (Auth + Firestore) · Framer Motion

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:3000
```

Environment variables:

| Variable | Description |
| --- | --- |
| `VITE_MOVIE_API_URL` | `https://api.themoviedb.org/3` |
| `VITE_MOVIE_API_KEY` | TMDB API key (v3) |
| `VITE_FIREBASE_*` | Web config of the Firebase project (`firebase apps:sdkconfig WEB`) |

## Firebase

Project: `filmflix-7b15r` (see `.firebaserc`). Live site: https://filmflix-7b15r.web.app

Data model:

```
users/{uid}                      displayName, email, createdAt
users/{uid}/wishlist/{movieId}   movieId, title, posterPath, releaseDate,
                                 voteAverage, watched, addedAt, watchedAt
```

Security rules (`firestore.rules`) allow each user to read/write only their own documents and validate the wishlist schema.

Deploy rules and auth config:

```bash
firebase deploy --only firestore,auth          # rules + auth
npm run build && firebase deploy --only hosting   # website
```

## Deploy (Vercel)

`vercel.json` rewrites all routes to `index.html`. Set the same `VITE_*` environment variables in the Vercel project settings.
