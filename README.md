# SAMPARK - Healthcare Web Application

A location-based web application that enables users to find nearby hospitals, book appointments, get AI-powered first-aid guidance, and access emergency services.

## Features

- **Find Nearby Hospitals & Clinics** - Search by category (human, veterinary, neurology, cardiology, etc.)
- **Register & Book Appointments** - Skip in-hospital paperwork and receive direct treatment
- **AI Chatbot for First-Aid Guidance** - Provides immediate medical advice
- **Emergency Prioritization** - High-priority cases receive immediate attention
- **Online Consultation** - Chat consultation before booking an appointment

## Tech Stack

### Frontend
- React.js
- HTML5, CSS3, JavaScript
- React Router for navigation
- Axios for API calls

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Socket.io for real-time communication
- JWT for authentication

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Sampark
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```
   Or install separately:
   ```bash
   # Root
   npm install
   
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

3. **Configure Environment Variables**

   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/sampark
   JWT_SECRET=your_jwt_secret_key_here
   CLIENT_URL=http://localhost:3000
   ```

   Create a `.env` file in the `frontend` directory (optional):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system or use a cloud MongoDB instance.

5. **Run the Application**

   **Option 1: Run both frontend and backend together**
   ```bash
   npm run dev
   ```

   **Option 2: Run separately**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm start
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
Sampark/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   ├── server.js        # Express server
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   └── App.js
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Hospitals
- `GET /api/hospitals` - Get all hospitals (with filters)
- `GET /api/hospitals/:id` - Get hospital by ID
- `GET /api/hospitals/:id/doctors` - Get doctors by hospital
- `POST /api/hospitals` - Create hospital (admin only)
- `PUT /api/hospitals/:id` - Update hospital (admin only)

### Appointments
- `GET /api/appointments` - Get user's appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Book appointment
- `PUT /api/appointments/:id/status` - Update appointment status
- `DELETE /api/appointments/:id` - Cancel appointment

### Chat
- `POST /api/chat/ai` - Chat with AI chatbot
- `GET /api/chat/history` - Get chat history

### Emergency
- `POST /api/emergency` - Create emergency request
- `GET /api/emergency` - Get all emergencies (admin/doctor)
- `GET /api/emergency/my-emergencies` - Get user's emergencies
- `PUT /api/emergency/:id/status` - Update emergency status

## Usage

1. **Register/Login**: Create an account or login to access the application
2. **Find Hospitals**: Use the search page to find nearby hospitals by category
3. **Book Appointment**: Select a hospital and doctor, then book an appointment
4. **AI Chat**: Get first-aid guidance from the AI chatbot
5. **Emergency**: Submit emergency requests for immediate attention
6. **Dashboard**: View and manage your appointments

## Development

### Adding New Features
- Backend: Add routes in `backend/routes/`, models in `backend/models/`
- Frontend: Add components in `frontend/src/components/`, pages in `frontend/src/pages/`

### Database Models
- User: Patient, doctor, admin accounts
- Hospital: Hospital/clinic information
- Doctor: Doctor profiles
- Appointment: Appointment bookings
- Emergency: Emergency requests

## Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Ensure MongoDB connection string is configured
3. Deploy to platforms like Heroku, AWS, Google Cloud, or Azure

### Frontend Deployment
1. Build the React app: `npm run build` in frontend directory
2. Deploy the `build` folder to platforms like Netlify, Vercel, or AWS S3

## Security Notes

- JWT tokens are used for authentication
- Passwords are hashed using bcrypt
- CORS is configured for cross-origin requests
- Input validation is implemented on both frontend and backend

## Future Enhancements

- Video consultation integration
- Payment gateway integration
- Real-time notifications
- Advanced AI chatbot with machine learning
- Mobile app development (React Native/Flutter)
- Doctor panel for managing appointments
- Admin dashboard for system management

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please contact the development team.




