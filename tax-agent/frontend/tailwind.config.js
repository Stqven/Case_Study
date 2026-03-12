/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#1A5276',
                    light: '#2E86C1',
                },
                accent: {
                    DEFAULT: '#27AE60',
                    alt: '#F39C12',
                },
                refund: '#1E8449',
                owed: '#B03A2E',
                background: '#F4F6F9',
                border: '#D5D8DC',
                text: {
                    DEFAULT: '#1C2833',
                    muted: '#717D7E',
                }
            },
        },
    },
    plugins: [],
}
