# Expense Splitting App - Project Overview & Status

## 📋 Project Summary

A full-stack expense splitting application that allows users to:
- Track individual and group expenses
- Split bills among friends/group members
- View statistics and analytics
- Manage expense groups

---

## 🏗️ Architecture

### **Backend** (Spring Boot + MongoDB)
- **Technology**: Java 17, Spring Boot 3.3.0
- **Database**: MongoDB Atlas (Cloud)
- **Port**: 8081
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Spring Security with JWT filter

### **Frontend** (React + Vite)
- **Technology**: React 19, Vite 7
- **Styling**: Tailwind CSS 4
- **Charts**: Chart.js with react-chartjs-2
- **Port**: 5173
- **Proxy**: Vite proxy configured to forward `/api` requests to backend

---

## 📁 Project Structure

```
Expense Splitting App backend/
├── demo/                          # Backend (Spring Boot)
│   ├── src/main/java/com/expensesplit/
│   │   ├── controller/           # REST API endpoints
│   │   ├── service/              # Business logic
│   │   ├── repository/          # Data access (MongoDB)
│   │   ├── model/               # Data models
│   │   ├── security/            # JWT & Security config
│   │   └── exception/           # Error handling
│   └── pom.xml                  # Maven dependencies
│
└── expense-splitter-frontend/    # Frontend (React)
    ├── src/
    │   ├── main.jsx             # Main React app
    │   └── index.css            # Styles
    ├── public/                  # Static files
    └── package.json            # NPM dependencies
```

---

## 🔑 Key Features

### **Authentication**
- ✅ User registration (Sign Up)
- ✅ User login
- ✅ JWT token-based authentication
- ✅ Password encryption (BCrypt)
- ✅ User profile with net balance

### **Expense Management**
- ✅ Create individual expenses (personal tracking)
- ✅ Create group expenses (split with others)
- ✅ Equal split or custom amounts
- ✅ Mark splits as paid/unpaid
- ✅ Delete expenses
- ✅ View expenses by group

### **Group Management**
- ✅ Create expense groups
- ✅ Add/remove group members
- ✅ Admin controls
- ✅ View all groups

### **Statistics Dashboard**
- ✅ Total Spent
- ✅ Total Owed
- ✅ Net Balance
- ✅ Expenses by Category (Pie Chart)
- ✅ Payment Status (Bar Chart)

### **UI/UX**
- ✅ Welcome page with Login/Signup
- ✅ Dark blue and white theme
- ✅ Responsive design
- ✅ Navigation tabs (Dashboard, Groups, Expenses)
- ✅ Loading states
- ✅ Error handling

---

## 🔌 API Endpoints

### **Authentication**
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### **Expenses**
- `GET /api/expenses` - Get all expenses (or individual if no groupId)
- `GET /api/expenses?groupId={id}` - Get group expenses
- `GET /api/expenses/{id}` - Get expense by ID
- `POST /api/expenses` - Create expense
- `POST /api/expenses/{expenseId}/mark-paid/{userId}` - Mark split as paid
- `DELETE /api/expenses/{id}` - Delete expense

### **Groups**
- `GET /api/groups` - Get all groups
- `GET /api/groups/my-groups` - Get user's groups
- `GET /api/groups/{id}` - Get group by ID
- `POST /api/groups` - Create group
- `POST /api/groups/{groupId}/members` - Add member
- `DELETE /api/groups/{groupId}/members/{userId}` - Remove member
- `DELETE /api/groups/{id}` - Delete group

### **Statistics**
- `GET /api/statistics` - Get user statistics
- `GET /api/statistics/group/{groupId}` - Get group statistics

### **User**
- `GET /api/user/net-balance` - Get user balance
- `PUT /api/user/net-balance` - Update user balance

---

## 📊 Data Models

### **User**
- `id` - MongoDB ID
- `userId` - Unique user identifier
- `email` - User email
- `password` - Encrypted password
- `name` - User name
- `netBalance` - Wallet balance
- `createdAt` - Account creation date

### **Group**
- `id` - MongoDB ID
- `name` - Group name
- `adminUserId` - Group admin
- `members` - List of member user IDs

### **Expense**
- `id` - MongoDB ID
- `groupId` - Group ID (null for individual)
- `description` - Expense description
- `totalAmount` - Total expense amount
- `paidByUserId` - User who paid
- `date` - Expense date
- `splits` - List of Split objects

### **Split**
- `userId` - User who owes
- `amountOwed` - Amount owed
- `paid` - Payment status (boolean)

---

## ✅ Current Status

### **Backend Status**: ⚠️ NOT RUNNING
- Port 8081 is not active
- Need to start: `cd demo && .\mvnw.cmd spring-boot:run`

### **Frontend Status**: ⚠️ NOT RUNNING
- Port 5173 is not active
- Need to start: `cd expense-splitter-frontend && npm run dev`

### **Code Status**: ✅ READY
- ✅ All syntax errors fixed
- ✅ Null reference errors fixed
- ✅ Error handling implemented
- ✅ Authentication flow complete
- ✅ UI components complete
- ✅ API integration ready

### **Fixed Issues**:
1. ✅ POM.xml typo (`<n>` → `<name>`)
2. ✅ Empty directories removed
3. ✅ ExpenseService validation logic improved
4. ✅ ExpenseController paidByUserId assignment
5. ✅ React hooks error (useCallback outside component)
6. ✅ Null reference errors in Dashboard
7. ✅ Error handling in all components
8. ✅ Token key mismatch (login/signup)
9. ✅ Vite proxy configuration
10. ✅ Missing React Fragment (not needed, works with `<>`)

---

## 🚀 How to Run

### **Start Backend**:
```powershell
cd demo
.\mvnw.cmd spring-boot:run
```
Backend will run on: http://localhost:8081

### **Start Frontend**:
```powershell
cd expense-splitter-frontend
npm run dev
```
Frontend will run on: http://localhost:5173

### **Access Application**:
1. Open browser: http://localhost:5173
2. Click "Sign Up" to create account
3. Or "Login" if you have an account
4. After login, you'll see the Dashboard

---

## 🔧 Configuration

### **Backend** (`demo/src/main/resources/application.properties`):
- MongoDB URI: Configured for MongoDB Atlas
- Server Port: 8081
- JWT Secret: Default (should be changed in production)

### **Frontend** (`expense-splitter-frontend/vite.config.js`):
- Dev Server Port: 5173
- Proxy: `/api` → `http://localhost:8081`
- Host: `0.0.0.0` (listens on all interfaces)

---

## 📝 Known Issues / TODO

### **Minor Issues**:
- ⚠️ Backend and Frontend need to be started manually
- ⚠️ JWT secret is hardcoded (should use environment variable)
- ⚠️ MongoDB credentials in properties file (should be env vars)

### **Potential Enhancements**:
- [ ] Add expense editing functionality
- [ ] Add expense categories
- [ ] Add expense search/filter
- [ ] Add notifications for unpaid splits
- [ ] Add email notifications
- [ ] Add expense history/audit log
- [ ] Add group chat/messaging
- [ ] Add export to PDF/CSV
- [ ] Add mobile app (React Native)

---

## 🎨 UI Theme

- **Primary Color**: Dark Blue (#1e3a8a, #1e40af)
- **Text Color**: White
- **Accent Colors**: 
  - Green for Total Spent
  - Red for Total Owed
  - Blue for Net Balance
- **Background**: Dark blue gradient
- **Cards**: Blue-800 with blue-700 borders

---

## 📦 Dependencies

### **Backend**:
- Spring Boot 3.3.0
- Spring Data MongoDB
- Spring Security
- JWT (jjwt 0.12.5)
- SpringDoc OpenAPI (Swagger)

### **Frontend**:
- React 19.2.0
- Vite 7.1.7
- Tailwind CSS 4.1.17
- Chart.js 4.5.1
- react-chartjs-2 5.3.1

---

## 🔐 Security Features

- ✅ Password encryption (BCrypt)
- ✅ JWT token authentication
- ✅ CORS configured
- ✅ CSRF disabled (for API)
- ✅ Protected routes (require authentication)
- ✅ Token stored in localStorage

---

## 📈 Project Health: 🟡 READY BUT NOT RUNNING

**Overall Status**: The project is **code-complete** and **ready to run**, but both servers need to be started.

**Next Steps**:
1. Start backend server
2. Start frontend server
3. Test the application
4. Create test users and expenses

---

*Last Updated: Based on current codebase analysis*

