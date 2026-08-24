# AI Test Case Generator (TCGMS)

An AI-assisted Test Case Generation and Management System that uses the Groq API with the Llama 3 model to generate structured test cases from natural-language software requirements, along with rule-based risk assessment, test case management, status tracking, analytics, and CSV export.

## Features

- **AI-Powered Test Generation**: Uses Groq API with Llama3 model to generate intelligent test cases
- **Risk Assessment**: Automatically categorizes test cases by risk level (High, Medium, Low)
- **Dashboard Analytics**: Visual representation of test case distribution and statistics
- **Test Case Management**: Full CRUD operations for managing test cases
- **Status Tracking**: Track test execution status (Passed, Failed, Not Executed)
- **CSV Export**: Export test cases for external reporting
- **Responsive Design**: Modern UI built with React and Tailwind CSS

## Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Groq SDK** for AI integration
- **Joi** for input validation
- **Helmet** for security
- **Rate Limiting** for API protection

### Frontend
- **React 18** with modern hooks
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Recharts** for data visualization
- **Axios** for API communication

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Groq API key (free at https://groq.com/)

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with the following variables:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/tcgms
GROQ_API_KEY=your_groq_api_key_here
FRONTEND_URL=http://localhost:5173
```

4. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Endpoints

### Test Cases
- `POST /api/testcases/generate` - Generate new test cases
- `GET /api/testcases` - Get all test cases
- `PUT /api/testcases/:id` - Update test case status
- `GET /api/testcases/analytics/dashboard` - Get dashboard analytics

### Health Check
- `GET /health` - Check server health status

## Usage

1. **Generate Test Cases**: 
   - Enter a module name (e.g., "User Authentication")
   - Provide detailed functional requirements
   - Click "Generate Test Cases"

2. **View Analytics**: 
   - Dashboard shows risk distribution
   - Visual charts for better understanding

3. **Manage Test Cases**:
   - View all generated test cases in a table
   - Update execution status using dropdown
   - Export data to CSV for reporting

## Risk Assessment Algorithm

The system uses keyword-based risk assessment:

- **High Risk Keywords**: payment, security, authentication, database, delete, update, transfer, password, transaction, crash, fail
- **Medium Risk Keywords**: profile, email, notification, download, upload, search, filter, session

Each high-risk keyword adds 3 points, medium-risk adds 1 point:
- ≥5 points = High Risk
- ≥2 points = Medium Risk
- <2 points = Low Risk

## Security Features

- Input validation with Joi schemas
- Rate limiting (100 requests per 15 minutes)
- CORS configuration
- Helmet.js for security headers
- MongoDB injection protection
- Error handling and logging

## Development

### Backend Scripts
- `npm start` - Production server
- `npm run dev` - Development with nodemon

### Frontend Scripts
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGO_URI` - MongoDB connection string
- `GROQ_API_KEY` - Groq API key for AI generation
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:5173)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For issues and questions, please create an issue in the repository.

---

**Note**: Make sure MongoDB is running before starting the backend server. The application will automatically create the necessary database and collections on first run.
