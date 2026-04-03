# SAMPARK Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Backend

Create a `.env` file in the `backend` directory with the following content:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sampark
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
CLIENT_URL=http://localhost:3000
```

**Note:** Replace `your_jwt_secret_key_here_change_this_in_production` with a strong random string for production.

### 3. Configure Frontend (Optional)

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB

Make sure MongoDB is running:

**Local MongoDB:**
```bash
# Windows
mongod

# Linux/Mac
sudo systemctl start mongod
# or
mongod
```

**MongoDB Atlas (Cloud):**
- Use your MongoDB Atlas connection string in the `MONGODB_URI` environment variable

### 5. Run the Application

**Option 1: Run both together (recommended)**
```bash
# From root directory
npm run dev
```

**Option 2: Run separately**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

### 6. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Initial Data Setup

After starting the application, you can create test data through the API or by using MongoDB directly.

### Create Admin User (via MongoDB)

```javascript
// Connect to MongoDB and run:
db.users.insertOne({
  name: "Admin User",
  email: "admin@sampark.com",
  password: "$2a$10$...", // Use bcrypt to hash password
  phone: "1234567890",
  role: "admin"
})
```

Or use the registration endpoint and manually update the role in the database.

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check the connection string in `.env`
- Verify network connectivity for cloud MongoDB

### Port Already in Use
- Change the PORT in backend `.env` file
- Update CLIENT_URL if needed

### CORS Errors
- Ensure CLIENT_URL in backend `.env` matches your frontend URL
- Check that both servers are running

### Module Not Found Errors
- Run `npm install` in the respective directory
- Delete `node_modules` and `package-lock.json`, then reinstall

## Production Deployment

### Backend
1. Set environment variables on your hosting platform
2. Use a production MongoDB instance
3. Use a strong JWT_SECRET
4. Enable HTTPS

### Frontend
1. Build the app: `npm run build` in frontend directory
2. Deploy the `build` folder to a static hosting service
3. Update API URL in environment variables




