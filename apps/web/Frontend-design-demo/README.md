# Frontend Design Prototypes

This directory contains standalone HTML prototypes used as visual references for Premily's web interface.

## Purpose

Prototypes are useful for exploring visual direction, layout, spacing, typography, component states, and responsive behavior before transferring a design into the Next.js application.

They are static HTML documents. They are not connected to the production API, application routing, authentication, or frontend state, and they should not be described as implemented features.

## View a prototype

Open the relevant `.html` file directly in a browser. No Next.js development server is required for a standalone HTML prototype unless that particular prototype explicitly depends on external resources.

## Move a design into the application

When implementing a prototype:

1. Identify the corresponding page or reusable component under `apps/web/`.
2. Recreate the design using the application's React components and styling system.
3. Connect real application data and API behavior; do not leave hard-coded prototype content in the live interface.
4. Preserve responsive behavior, accessibility, and loading, empty, and error states.
5. Verify the result in the running Next.js application.

Keep prototypes clearly separated from production components so a static mockup cannot be mistaken for a working feature.
