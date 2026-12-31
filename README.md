# Shri Sanjay Agarwal Memorial International FIDE Rated Rapid Chess Tournament

A responsive, interactive HTML website based on the supplied **Tournament catalog.pdf** (10 pages).

## Technology
- HTML5, CSS3, Bootstrap 5.3.3
- Vanilla JavaScript (ES6)
- Bootstrap Icons
- Google Fonts: DM Sans and Playfair Display

## Run locally

Open `index.html` directly in a browser, or run a local server from this folder:

```bash
php -S localhost:8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
pdf-to-web/
├── index.html
├── README.md
└── assets/
    ├── css/style.css
    ├── js/script.js
    └── images/
        ├── logo-*.png
        ├── sanjay-agarwal.jpg
        ├── chess-art.jpg
        ├── registration-qr.jpg
        ├── payment-qr.jpg
        ├── whatsapp-qr.jpg
        ├── catalog-page-9.jpg
        └── catalog-page-10.jpg
```

## Included content
- Event title, dates, event code, affiliations, organizers and venue
- Tournament schedule and time control
- Main, rating, distinguished, age-group and special award prize structures
- Entry fee table, registration link, payment details and QR images
- Eligibility, system of play, default time, protests, appeals, withdrawal, tie-break, device and federation registration rules
- General instructions, food, accommodation and transport details
- Organizing committee, patrons and assistance contacts
- Previous-edition gallery and Bareilly map visual

## Interactive features
- Sticky responsive navigation with active section indication
- Reading progress and back-to-top control
- Light/dark theme toggle
- Schedule search and sortable table columns
- Click-to-zoom images and QR codes
- Print-friendly styles (use browser Print / Save as PDF)

## Source fidelity notes
The supplied catalogue is the source of truth. The logo row, portrait, chess artwork, QR codes and visual pages are cropped from the PDF. Prize and schedule values are transcribed from the rendered pages. Where the source uses abbreviated labels (for example `T.`), the website retains those labels. Verify payment details with the organizers before making a transfer.
