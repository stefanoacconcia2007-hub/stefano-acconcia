import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Phone, Mail, User, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarComponent } from '../components/ui/calendar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { restaurantInfo } from '../data/restaurantData';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReservationPage = () => {
  const [step, setStep] = useState(1); // 1: date, 2: time, 3: details, 4: confirmation
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [reservationComplete, setReservationComplete] = useState(false);
  const [reservationDetails, setReservationDetails] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    guests: 2,
    notes: ''
  });

  // Fetch availability when date is selected
  useEffect(() => {
    if (selectedDate) {
      fetchAvailability(selectedDate);
    }
  }, [selectedDate]);

  const fetchAvailability = async (date) => {
    setLoading(true);
    setError(null);
    try {
      const dateStr = formatDateForAPI(date);
      const response = await axios.get(`${API}/reservations/availability?date=${dateStr}`);
      setAvailability(response.data.slots);
    } catch (err) {
      console.error('Error fetching availability:', err);
      setError('Errore nel caricamento disponibilità');
    } finally {
      setLoading(false);
    }
  };

  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDateDisplay = (date) => {
    return date.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Check if date is Monday for different hours
  const isMonday = (date) => date.getDay() === 1;

  // Filter time slots based on day
  const getAvailableSlots = () => {
    if (!selectedDate || !availability.length) return [];
    
    if (isMonday(selectedDate)) {
      // Monday: 19:30-00:00
      return availability.filter(slot => {
        const hour = parseInt(slot.time.split(':')[0]);
        const minute = parseInt(slot.time.split(':')[1]);
        return hour > 19 || (hour === 19 && minute >= 30);
      });
    }
    return availability;
  };

  // Disable past dates and Sundays (if closed)
  const disabledDays = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const reservationData = {
        ...formData,
        date: formatDateForAPI(selectedDate),
        time: selectedTime
      };

      const response = await axios.post(`${API}/reservations`, reservationData);
      setReservationDetails(response.data);
      setReservationComplete(true);
      setStep(4);
    } catch (err) {
      console.error('Error creating reservation:', err);
      setError('Errore nella prenotazione. Riprova o chiamaci.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedDate(null);
    setSelectedTime(null);
    setFormData({ name: '', phone: '', email: '', guests: 2, notes: '' });
    setReservationComplete(false);
    setReservationDetails(null);
  };

  // Confirmation screen
  if (reservationComplete && reservationDetails) {
    return (
      <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="reservation-confirmation">
        <div className="max-w-2xl mx-auto px-6 md:px-12 py-16">
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-8 md:p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-[#4A5D23]/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-[#4A5D23]" />
            </div>
            
            <h1 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl font-semibold text-[#1C1A17] mb-4">
              Prenotazione Confermata!
            </h1>
            
            <p className="text-[#5C574F] mb-8">
              La tua prenotazione è stata registrata. Ti aspettiamo!
            </p>

            <div className="bg-[#FDFBF7] rounded-xl p-6 mb-8 text-left space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[#C84B31]" />
                <span className="text-[#1C1A17]">{formatDateDisplay(selectedDate)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#C84B31]" />
                <span className="text-[#1C1A17]">Ore {reservationDetails.time}</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-[#C84B31]" />
                <span className="text-[#1C1A17]">{reservationDetails.guests} {reservationDetails.guests === 1 ? 'persona' : 'persone'}</span>
              </div>
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-[#C84B31]" />
                <span className="text-[#1C1A17]">{reservationDetails.name}</span>
              </div>
            </div>

            <p className="text-sm text-[#5C574F] mb-6">
              Per modifiche o cancellazioni, chiamaci al<br />
              <a href={restaurantInfo.phoneLink} className="text-[#C84B31] font-medium">
                {restaurantInfo.phone}
              </a>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={resetForm}
                variant="outline"
                className="border-[#C84B31] text-[#C84B31] hover:bg-[#C84B31] hover:text-white"
                data-testid="new-reservation-button"
              >
                Nuova Prenotazione
              </Button>
              <Link to="/">
                <Button className="bg-[#C84B31] hover:bg-[#A63C26] w-full" data-testid="back-home-button">
                  Torna alla Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="reservation-page">
      {/* Page Header */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
            Prenota il Tuo Tavolo
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Prenotazione
          </h1>
        </div>
      </section>

      {/* Progress Steps */}
      <div className="max-w-3xl mx-auto px-6 md:px-12 py-8">
        <div className="flex items-center justify-center gap-2 md:gap-4 mb-8">
          {[
            { num: 1, label: 'Data' },
            { num: 2, label: 'Orario' },
            { num: 3, label: 'Dettagli' }
          ].map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  step >= s.num 
                    ? 'bg-[#C84B31] text-white' 
                    : 'bg-[#E8E1D5] text-[#5C574F]'
                }`}
              >
                {s.num}
              </div>
              <span className={`ml-2 text-sm hidden sm:inline ${step >= s.num ? 'text-[#1C1A17]' : 'text-[#5C574F]'}`}>
                {s.label}
              </span>
              {i < 2 && (
                <div className={`w-8 md:w-16 h-0.5 mx-2 ${step > s.num ? 'bg-[#C84B31]' : 'bg-[#E8E1D5]'}`} />
              )}
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-center">
            {error}
          </div>
        )}

        {/* Step 1: Select Date */}
        {step === 1 && (
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6 md:p-8" data-testid="step-date">
            <h2 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1C1A17] mb-6 text-center">
              Seleziona la Data
            </h2>
            
            <div className="flex justify-center">
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  if (date) setStep(2);
                }}
                disabled={disabledDays}
                className="rounded-xl border border-[#E8E1D5] bg-[#FDFBF7] p-4"
                data-testid="reservation-calendar"
              />
            </div>

            <p className="text-center text-sm text-[#5C574F] mt-6">
              <Clock className="w-4 h-4 inline mr-1" />
              Orari: Mar-Dom 16:00-00:00 | Lun 19:30-00:00
            </p>
          </div>
        )}

        {/* Step 2: Select Time */}
        {step === 2 && (
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6 md:p-8" data-testid="step-time">
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-2 text-[#5C574F] hover:text-[#C84B31] mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Cambia data
            </button>

            <h2 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1C1A17] mb-2 text-center">
              Seleziona l'Orario
            </h2>
            <p className="text-center text-[#5C574F] mb-6">
              {selectedDate && formatDateDisplay(selectedDate)}
            </p>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-2 border-[#C84B31] border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="mt-4 text-[#5C574F]">Caricamento disponibilità...</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {getAvailableSlots().map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => {
                      if (slot.available) {
                        setSelectedTime(slot.time);
                        setStep(3);
                      }
                    }}
                    disabled={!slot.available}
                    data-testid={`time-slot-${slot.time}`}
                    className={`py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                      slot.available
                        ? selectedTime === slot.time
                          ? 'bg-[#C84B31] text-white'
                          : 'bg-[#FDFBF7] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white border border-[#E8E1D5]'
                        : 'bg-[#E8E1D5] text-[#5C574F] cursor-not-allowed opacity-50'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Details Form */}
        {step === 3 && (
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6 md:p-8" data-testid="step-details">
            <button
              onClick={() => setStep(2)}
              className="flex items-center gap-2 text-[#5C574F] hover:text-[#C84B31] mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Cambia orario
            </button>

            <h2 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1C1A17] mb-2 text-center">
              I Tuoi Dati
            </h2>
            <p className="text-center text-[#5C574F] mb-6">
              {selectedDate && formatDateDisplay(selectedDate)} alle {selectedTime}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                  <User className="w-4 h-4 text-[#C84B31]" />
                  Nome e Cognome *
                </label>
                <Input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Mario Rossi"
                  className="bg-[#FDFBF7] border-[#E8E1D5]"
                  data-testid="input-name"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                  <Phone className="w-4 h-4 text-[#C84B31]" />
                  Telefono *
                </label>
                <Input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+39 333 1234567"
                  className="bg-[#FDFBF7] border-[#E8E1D5]"
                  data-testid="input-phone"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                  <Mail className="w-4 h-4 text-[#C84B31]" />
                  Email (opzionale)
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="mario@email.com"
                  className="bg-[#FDFBF7] border-[#E8E1D5]"
                  data-testid="input-email"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                  <Users className="w-4 h-4 text-[#C84B31]" />
                  Numero Persone *
                </label>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, guests: Math.max(1, formData.guests - 1) })}
                    className="w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#E8E1D5] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white hover:border-[#C84B31] transition-colors"
                    data-testid="guests-minus"
                  >
                    -
                  </button>
                  <span className="text-xl font-medium text-[#1C1A17] w-12 text-center" data-testid="guests-count">
                    {formData.guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, guests: Math.min(20, formData.guests + 1) })}
                    className="w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#E8E1D5] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white hover:border-[#C84B31] transition-colors"
                    data-testid="guests-plus"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                  <MessageSquare className="w-4 h-4 text-[#C84B31]" />
                  Note (opzionale)
                </label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Allergie, seggiolone, occasione speciale..."
                  className="bg-[#FDFBF7] border-[#E8E1D5] min-h-[100px]"
                  data-testid="input-notes"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting || !formData.name || !formData.phone}
                className="w-full bg-[#C84B31] hover:bg-[#A63C26] py-6 text-lg"
                data-testid="submit-reservation"
              >
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Prenotazione in corso...
                  </>
                ) : (
                  'Conferma Prenotazione'
                )}
              </Button>
            </form>
          </div>
        )}

        {/* Contact alternative */}
        <div className="mt-8 text-center">
          <p className="text-[#5C574F]">
            Preferisci prenotare per telefono?
          </p>
          <a
            href={restaurantInfo.phoneLink}
            className="inline-flex items-center gap-2 text-[#C84B31] font-medium mt-2 hover:underline"
            data-testid="call-to-reserve"
          >
            <Phone className="w-4 h-4" />
            {restaurantInfo.phone}
          </a>
        </div>
      </div>
    </main>
  );
};

export default ReservationPage;
