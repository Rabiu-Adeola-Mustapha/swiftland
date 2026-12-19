# Biodata

A responsive, single-device biodata application built with React and Vite. Profiles and photographs are stored in the current browser's local storage. They are accessible to anyone using that browser profile and can be removed by clearing site data. They do not sync between devices.

## Run and deploy

Run `npm install`, then `npm run dev`. Run `npm run build` to generate the static `dist` directory; deploy that directory to a static host using HTTPS. Use `npm run preview` to preview the production build. Camera access requires HTTPS or localhost.

Edit field definitions and sample values in `src/data/biodata.js`. JPEG and PNG photos up to 2 MB can be uploaded when the camera is unavailable.

## Scope

This is a local application with no server, real authentication, account management, access control, or remote backup. A multi-user deployment that collects real personal data requires an authentication service, private server-side storage, and appropriate data management before release.
