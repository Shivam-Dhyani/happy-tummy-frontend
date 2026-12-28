# Happy Tummy Frontend [[Live Link](https://dev-happy-tummy-app.netlify.app/)]

Welcome to the **Happy Tummy** app! This is the frontend of the Happy Tummy application designed to simplify and centralize tiffin order management within an organization.

## 🚀 Overview

Happy Tummy serves as a centralized platform for managing daily tiffin orders and tracking monthly expenses for employees. With this app, both employees and managers can streamline the process of choosing tiffins and maintaining records, saving valuable time and effort.

### Key Features:

- **Employee Options**: Employees can select from multiple tiffin options daily.
- **Manager Dashboard**: Managers can manage daily tiffin orders and track monthly expenses for all employees, and even send **Whatsapp Message** to Employyes for Monthly Bills.
- **Expense Tracking**: Automatically calculates monthly expenses for tiffins, eliminating the need for manual record-keeping.
- **Time Saver**: Reduces time spent on discussions and maintaining manual lists of orders and expenses.
- **Happy Organization**: Fosters a stress-free environment by simplifying food order management.

## 🌟 Why Happy Tummy?

Happy Tummy aims to achieve a "Happy Tummy State" in your organization by ensuring:

- **Efficiency**: Eliminates the need for manual tracking of tiffin orders and expenses.
- **Simplicity**: Provides an easy-to-use interface for both employees and managers.

---

## 🌐 Related Repository  

You can find the **Happy Tummy Backend** repository here:  
[Happy Tummy Backend Repository](https://github.com/Shivam-Dhyani/happy-tummy-backend) 

---

## 📦 Project Setup

### Prerequisites

To run this app locally, make sure you have:

- [Node.js](https://nodejs.org/) installed
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/) as a package manager

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Shivam-Dhyani/happy-tummy-frontend
   cd happy-tummy-frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```
   
3. Set up the `.env` file with the following:  

   ```env  
   VITE_REACT_APP_API_URL=your-backend-api-base-url
   ``` 

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Build the app for production:

   ```bash
   npm run build
   ```

6. Preview the production build:
   ```bash
   npm run preview
   ```

---

## 🛠️ Built With

- **Framework**: [React](https://reactjs.org/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/)
- **Styling**: [Material-UI](https://mui.com/) with Emotion
- **Forms**: [Formik](https://formik.org/) and [Yup](https://github.com/jquense/yup)
- **Date Utilities**: [Day.js](https://day.js.org/) and [Moment.js](https://momentjs.com/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Notifications**: [React Toastify](https://fkhadra.github.io/react-toastify/)
- **HTTP Client**: [Axios](https://axios-http.com/)

---

## 🛡️ Development Tools

- **Development Server**: [Vite](https://vitejs.dev/)
- **Linting**: [ESLint](https://eslint.org/)
- **PWA Support**: [vite-plugin-pwa](https://vite-plugin-pwa.netlify.app/)

---

## 🤝 Contribution

We welcome contributions to make **Happy Tummy** even better! Feel free to:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m "Add a new feature"`
4. Push the branch: `git push origin feature-name`
5. Open a Pull Request

---

## ❤️ Acknowledgments

Special thanks to everyone contributing to making organizations happier and more efficient with **Happy Tummy**.


## Portfolio demo and live workspace

The public demo uses fictional, in-memory employee, menu and order data. Both role experiences work without a backend. Reset clears only sample data. The live workspace authenticates against the configured VITE_REACT_APP_API_URL backend and keeps the session token in memory. The real backend is protected by role-based authentication.
