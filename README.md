# Event Management App

A complete React Native event management application with user and admin roles, featuring event booking, seat management, and a beautiful UI design.

## Features

### 🔐 Authentication
- **User Login**: Regular users can browse and book events
- **Admin Login**: Admins can manage events, view analytics
- **Demo Credentials**:
  - Admin: `admin@event.com` / `admin123`
  - User: `user@event.com` / `user123`

### 👤 User Features
- Browse available events
- Book events with seat selection
- View booking history
- Real-time seat availability
- Beautiful dashboard with statistics

### 👨‍💼 Admin Features
- Add new events with details
- Edit existing events
- Delete events
- View booking analytics
- Manage event capacity
- Revenue tracking

### 🎨 UI/UX Features
- Modern, responsive design
- Beautiful gradient headers
- Interactive cards and buttons
- Smooth navigation
- Real-time updates
- Intuitive user interface

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Development Server**
   ```bash
   npm start
   ```

3. **Run on Device/Simulator**
   ```bash
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   ```

## Project Structure

```
src/
├── screens/
│   ├── LoginScreen.js      # Authentication screen
│   ├── UserDashboard.js    # User main dashboard
│   ├── AdminDashboard.js   # Admin main dashboard
│   ├── EventDetails.js     # Events listing
│   ├── AddEvent.js         # Add new event (Admin)
│   ├── EditEvent.js        # Edit event (Admin)
│   ├── BookEvent.js        # Book event (User)
│   ├── MyBookings.js       # User bookings
│   └── Profile.js          # User profile
```

## Key Components

### Authentication System
- Role-based access control
- Secure login with AsyncStorage
- Automatic session management

### Event Management
- CRUD operations for events
- Real-time seat tracking
- Booking validation
- Event scheduling

### Booking System
- Seat selection interface
- Price calculation
- Booking confirmation
- Cancellation support

### Data Persistence
- AsyncStorage for local data
- Event and booking storage
- User session management

## Technologies Used

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **React Navigation**: Navigation library
- **AsyncStorage**: Local data storage
- **Expo Linear Gradient**: Beautiful gradients
- **React Native Vector Icons**: Icon library

## Getting Started

1. Clone the repository
2. Install dependencies with `npm install`
3. Start the development server with `npm start`
4. Use Expo Go app to scan QR code or run on simulator

## Demo Credentials

### Admin Access
- **Email**: admin@event.com
- **Password**: admin123
- **Features**: Full event management, analytics, user oversight

### User Access
- **Email**: user@event.com
- **Password**: user123
- **Features**: Browse events, make bookings, view history

## Features Overview

### 🎯 Core Functionality
- **Event Creation**: Admins can create events with all details
- **Seat Management**: Real-time seat tracking and availability
- **Booking System**: Users can book multiple seats
- **Payment Integration**: Price calculation and booking confirmation
- **User Management**: Profile management and statistics

### 📊 Analytics & Reporting
- **Admin Dashboard**: Revenue, bookings, event statistics
- **User Dashboard**: Personal booking history and spending
- **Real-time Updates**: Live data synchronization

### 🎨 Design System
- **Modern UI**: Clean, professional interface
- **Responsive Design**: Works on all screen sizes
- **Color Scheme**: Blue and green theme matching the design
- **Interactive Elements**: Smooth animations and transitions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
