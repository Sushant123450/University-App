
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      width: {
        '133': '133.33%',
      },
      height: {
        '133': '133.33%',
      },
      scale: {
        '75': '0.75',
      },
      colors: {
        primaryColor: '#084782',
        customGray: "#656565",
        bgGreenCompleted: "#EBF9F1",
        textGreenCompleted: "#1F9254",
        stroke: "#6164ce80",
        secondaryColor: "#E8F9FF"

      },
      fontFamily: {
        sans: ["Roboto", 'sans-serif'],
        title: ['"Cabin"', '"Open Sans"', "Sans-serif",]
      },
      fontSize: {
        sm: "14px",
        md: "16px",
        lg: "18px",
        xl: "20px",
        "2xl": "26px",
        "3xl": "32px",
        "4xl": "34px",
        "5xl": "42px",
      },
    },

  },
  plugins: [],
};
