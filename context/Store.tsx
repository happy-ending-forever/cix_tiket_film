import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Booking, Cinema, Showtime, Movie } from '../types';

interface StoreContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  
  // Booking Flow State
  currentBooking: {
    movie: Movie | null;
    cinema: Cinema | null;
    date: Date | null;
    showtime: Showtime | null;
    selectedSeats: string[];
  };
  setBookingMovie: (movie: Movie) => void;
  setBookingCinema: (cinema: Cinema) => void;
  setBookingDate: (date: Date) => void;
  setBookingShowtime: (time: Showtime) => void;
  toggleSeat: (seatId: string) => void;
  resetBooking: () => void;
  
  // Completed Bookings
  bookings: Booking[];
  addBooking: (booking: Booking) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Auth - Initialize from local storage if available
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cix_current_session');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('cix_current_session', JSON.stringify(user));
    } else {
      localStorage.removeItem('cix_current_session');
    }
  }, [user]);

  // Booking Flow
  const [currentBooking, setCurrentBooking] = useState({
    movie: null as Movie | null,
    cinema: null as Cinema | null,
    date: null as Date | null,
    showtime: null as Showtime | null,
    selectedSeats: [] as string[],
  });

  // History - Persist bookings
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('cix_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cix_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const login = (email: string, password: string): boolean => {
    const storedUsers = JSON.parse(localStorage.getItem('cix_users') || '[]');
    const foundUser = storedUsers.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      setUser({
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        isAdmin: foundUser.isAdmin
      });
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, password: string): boolean => {
    const storedUsers = JSON.parse(localStorage.getItem('cix_users') || '[]');
    
    if (storedUsers.some((u: any) => u.email === email)) {
      return false; // User exists
    }

    const newUser = {
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      password,
      isAdmin: email.includes('admin') // Simple logic for demo: admin in email = admin role
    };

    storedUsers.push(newUser);
    localStorage.setItem('cix_users', JSON.stringify(storedUsers));

    // Auto login
    setUser({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      isAdmin: newUser.isAdmin
    });
    return true;
  };

  const logout = () => setUser(null);

  const setBookingMovie = (movie: Movie) => setCurrentBooking(prev => ({ ...prev, movie, cinema: null, showtime: null, selectedSeats: [] }));
  const setBookingCinema = (cinema: Cinema) => setCurrentBooking(prev => ({ ...prev, cinema }));
  const setBookingDate = (date: Date) => setCurrentBooking(prev => ({ ...prev, date }));
  const setBookingShowtime = (showtime: Showtime) => setCurrentBooking(prev => ({ ...prev, showtime }));
  
  const toggleSeat = (seatId: string) => {
    setCurrentBooking(prev => {
      const isSelected = prev.selectedSeats.includes(seatId);
      if (isSelected) {
        return { ...prev, selectedSeats: prev.selectedSeats.filter(id => id !== seatId) };
      } else {
        return { ...prev, selectedSeats: [...prev.selectedSeats, seatId] };
      }
    });
  };

  const resetBooking = () => {
    setCurrentBooking({
      movie: null,
      cinema: null,
      date: null,
      showtime: null,
      selectedSeats: []
    });
  };

  const addBooking = (booking: Booking) => {
    setBookings(prev => [booking, ...prev]);
  };

  return (
    <StoreContext.Provider value={{
      user, login, register, logout,
      currentBooking, setBookingMovie, setBookingCinema, setBookingDate, setBookingShowtime, toggleSeat, resetBooking,
      bookings, addBooking
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};