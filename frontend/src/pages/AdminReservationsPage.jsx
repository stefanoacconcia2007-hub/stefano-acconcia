import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Phone, CheckCircle, XCircle, AlertCircle, Trash2, Lock, Unlock, Plus, User, KeyRound, Settings } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Calendar as CalendarComponent } from '../components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminReservationsPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  
  // Change password state
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePasswordError, setChangePasswordError] = useState('');
  const [changePasswordSuccess, setChangePasswordSuccess] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  
  // Block slots state
  const [selectedBlockDate, setSelectedBlockDate] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Manual reservation state
  const [selectedManualDate, setSelectedManualDate] = useState(null);
  const [manualAvailability, setManualAvailability] = useState([]);
  const [loadingManualSlots, setLoadingManualSlots] = useState(false);
  const [selectedManualTime, setSelectedManualTime] = useState(null);
  const [manualForm, setManualForm] = useState({
    name: '',
    phone: '',
    guests: 2,
    notes: ''
  });
  const [submittingManual, setSubmittingManual] = useState(false);

  // Check if already authenticated (from localStorage)
  useEffect(() => {
    const savedAuth = localStorage.getItem('fratetac_admin_auth');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setPasswordError(false);
    
    try {
      await axios.post(`${API}/admin/verify-password`, { password: passwordInput });
      setIsAuthenticated(true);
      localStorage.setItem('fratetac_admin_auth', 'true');
    } catch (err) {
      setPasswordError(true);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangePasswordError('');
    setChangePasswordSuccess(false);
    
    if (newPassword !== confirmPassword) {
      setChangePasswordError('Le password non coincidono');
      return;
    }
    
    if (newPassword.length < 4) {
      setChangePasswordError('La password deve avere almeno 4 caratteri');
      return;
    }
    
    setChangingPassword(true);
    
    try {
      await axios.post(`${API}/admin/change-password`, {
        current_password: currentPassword,
        new_password: newPassword
      });
      setChangePasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowChangePassword(false), 2000);
    } catch (err) {
      setChangePasswordError(err.response?.data?.detail || 'Errore nel cambio password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('fratetac_admin_auth');
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchReservations();
    }
  }, [filter, dateFilter, isAuthenticated]);

  useEffect(() => {
    if (selectedBlockDate) {
      fetchAvailability(selectedBlockDate);
    }
  }, [selectedBlockDate]);

  useEffect(() => {
    if (selectedManualDate) {
      fetchManualAvailability(selectedManualDate);
    }
  }, [selectedManualDate]);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      let url = `${API}/reservations`;
      const params = new URLSearchParams();
      if (filter !== 'all') params.append('status', filter);
      if (dateFilter) params.append('date', dateFilter);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await axios.get(url);
      setReservations(response.data);
    } catch (err) {
      console.error('Error fetching reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async (date) => {
    setLoadingSlots(true);
    try {
      const dateStr = formatDateForAPI(date);
      const response = await axios.get(`${API}/reservations/availability?date=${dateStr}`);
      setAvailability(response.data.slots);
    } catch (err) {
      console.error('Error fetching availability:', err);
    } finally {
      setLoadingSlots(false);
    }
  };

  const fetchManualAvailability = async (date) => {
    setLoadingManualSlots(true);
    try {
      const dateStr = formatDateForAPI(date);
      const response = await axios.get(`${API}/reservations/availability?date=${dateStr}`);
      setManualAvailability(response.data.slots);
    } catch (err) {
      console.error('Error fetching availability:', err);
    } finally {
      setLoadingManualSlots(false);
    }
  };

  const formatDateForAPI = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.patch(`${API}/reservations/${id}`, { status: newStatus });
      fetchReservations();
    } catch (err) {
      console.error('Error updating reservation:', err);
    }
  };

  const deleteReservation = async (id) => {
    if (!window.confirm('Sei sicuro di voler eliminare questa prenotazione?')) return;
    try {
      await axios.delete(`${API}/reservations/${id}`);
      fetchReservations();
    } catch (err) {
      console.error('Error deleting reservation:', err);
    }
  };

  const blockSlot = async (time) => {
    if (!selectedBlockDate) return;
    try {
      await axios.post(`${API}/blocked-slots`, {
        date: formatDateForAPI(selectedBlockDate),
        time: time,
        reason: "Bloccato manualmente"
      });
      fetchAvailability(selectedBlockDate);
    } catch (err) {
      console.error('Error blocking slot:', err);
      alert(err.response?.data?.detail || 'Errore nel bloccare l\'orario');
    }
  };

  const unblockSlot = async (time) => {
    if (!selectedBlockDate) return;
    try {
      await axios.delete(`${API}/blocked-slots/by-date-time?date=${formatDateForAPI(selectedBlockDate)}&time=${time}`);
      fetchAvailability(selectedBlockDate);
    } catch (err) {
      console.error('Error unblocking slot:', err);
    }
  };

  const handleManualReservation = async (e) => {
    e.preventDefault();
    if (!selectedManualDate || !selectedManualTime) return;
    
    setSubmittingManual(true);
    try {
      await axios.post(`${API}/reservations`, {
        ...manualForm,
        date: formatDateForAPI(selectedManualDate),
        time: selectedManualTime,
        notes: manualForm.notes ? `[Telefono] ${manualForm.notes}` : '[Prenotazione telefonica]'
      });
      
      setManualForm({ name: '', phone: '', guests: 2, notes: '' });
      setSelectedManualTime(null);
      setSelectedManualDate(null);
      setManualAvailability([]);
      fetchReservations();
      alert('Prenotazione inserita con successo!');
    } catch (err) {
      console.error('Error creating manual reservation:', err);
      alert('Errore nell\'inserimento della prenotazione');
    } finally {
      setSubmittingManual(false);
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const formatDateDisplay = (date) => {
    return date.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    };
    const labels = {
      pending: 'In attesa',
      confirmed: 'Confermata',
      cancelled: 'Cancellata'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const groupedReservations = reservations.reduce((groups, res) => {
    const date = res.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(res);
    return groups;
  }, {});

  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="admin-reservations-page">
      
      {/* Password Gate */}
      {!isAuthenticated ? (
        <div className="min-h-[80vh] flex items-center justify-center px-6">
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-8 md:p-12 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-full bg-[#C84B31]/10 flex items-center justify-center mx-auto mb-6">
              <KeyRound className="w-8 h-8 text-[#C84B31]" />
            </div>
            <h1 className="font-['Cormorant_Garamond'] text-3xl font-semibold text-[#1C1A17] mb-2">
              Area Riservata
            </h1>
            <p className="text-[#5C574F] mb-8">
              Inserisci la password per accedere al gestionale
            </p>
            
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError(false);
                }}
                placeholder="Password"
                className={`bg-[#FDFBF7] border-[#E8E1D5] text-center text-lg py-6 ${
                  passwordError ? 'border-red-500' : ''
                }`}
                data-testid="admin-password-input"
              />
              {passwordError && (
                <p className="text-red-500 text-sm">Password errata</p>
              )}
              <Button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#C84B31] hover:bg-[#A63C26] py-6"
                data-testid="admin-login-button"
              >
                {loginLoading ? 'Verifica...' : 'Accedi'}
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <>
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">Gestione</p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Prenotazioni
          </h1>
          <button
            onClick={handleLogout}
            className="mt-4 text-sm text-[#5C574F] hover:text-[#C84B31] underline"
            data-testid="admin-logout-button"
          >
            Esci dall'area riservata
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <Tabs defaultValue="reservations" className="w-full">
          <TabsList className="grid w-full max-w-3xl grid-cols-4 mb-8">
            <TabsTrigger value="reservations" data-testid="tab-reservations">Prenotazioni</TabsTrigger>
            <TabsTrigger value="manual" data-testid="tab-manual">+ Nuova</TabsTrigger>
            <TabsTrigger value="block-slots" data-testid="tab-block-slots">Blocca Orari</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Impostazioni</TabsTrigger>
          </TabsList>

          {/* TAB 1: Reservations List */}
          <TabsContent value="reservations">
            <div className="flex flex-wrap gap-4 mb-8">
              <div className="flex gap-2">
                {[
                  { value: 'all', label: 'Tutte' },
                  { value: 'pending', label: 'In attesa' },
                  { value: 'confirmed', label: 'Confermate' },
                  { value: 'cancelled', label: 'Cancellate' }
                ].map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFilter(f.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      filter === f.value ? 'bg-[#C84B31] text-white' : 'bg-[#F4EFE6] text-[#1C1A17] hover:bg-[#E8E1D5]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border border-[#E8E1D5] bg-[#FDFBF7] text-sm"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter('')} className="px-4 py-2 text-sm text-[#5C574F] hover:text-[#C84B31]">
                  Cancella filtro
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-4">
                <p className="text-sm text-[#5C574F]">Totale</p>
                <p className="text-2xl font-semibold text-[#1C1A17]">{reservations.length}</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <p className="text-sm text-yellow-700">In attesa</p>
                <p className="text-2xl font-semibold text-yellow-800">{reservations.filter(r => r.status === 'pending').length}</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <p className="text-sm text-green-700">Confermate</p>
                <p className="text-2xl font-semibold text-green-800">{reservations.filter(r => r.status === 'confirmed').length}</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-sm text-red-700">Cancellate</p>
                <p className="text-2xl font-semibold text-red-800">{reservations.filter(r => r.status === 'cancelled').length}</p>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-2 border-[#C84B31] border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : reservations.length === 0 ? (
              <div className="text-center py-12 bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl">
                <AlertCircle className="w-12 h-12 text-[#5C574F] mx-auto mb-4" />
                <p className="text-[#5C574F]">Nessuna prenotazione trovata</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Object.entries(groupedReservations).sort(([a], [b]) => a.localeCompare(b)).map(([date, dateReservations]) => (
                  <div key={date}>
                    <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#C84B31]" />
                      {formatDate(date)}
                      <span className="text-sm font-normal text-[#5C574F]">({dateReservations.length})</span>
                    </h3>
                    <div className="space-y-3">
                      {dateReservations.sort((a, b) => a.time.localeCompare(b.time)).map((res) => (
                        <div key={res.id} className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-4 md:p-6">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex-1 min-w-[200px]">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="font-medium text-[#1C1A17]">{res.name}</span>
                                {getStatusBadge(res.status)}
                                {res.notes && res.notes.includes('[Telefono]') && (
                                  <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">Tel</span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-[#5C574F]">
                                <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{res.time}</span>
                                <span className="flex items-center gap-1"><Users className="w-4 h-4" />{res.guests} persone</span>
                                <a href={`tel:${res.phone}`} className="flex items-center gap-1 hover:text-[#C84B31]">
                                  <Phone className="w-4 h-4" />{res.phone}
                                </a>
                              </div>
                              {res.notes && <p className="mt-2 text-sm text-[#5C574F] italic">Note: {res.notes}</p>}
                            </div>
                            <div className="flex gap-2">
                              {res.status !== 'confirmed' && (
                                <Button size="sm" onClick={() => updateStatus(res.id, 'confirmed')} className="bg-green-600 hover:bg-green-700">
                                  <CheckCircle className="w-4 h-4 mr-1" />Conferma
                                </Button>
                              )}
                              {res.status !== 'cancelled' && (
                                <Button size="sm" variant="outline" onClick={() => updateStatus(res.id, 'cancelled')} className="border-red-300 text-red-600 hover:bg-red-50">
                                  <XCircle className="w-4 h-4 mr-1" />Cancella
                                </Button>
                              )}
                              <Button size="sm" variant="ghost" onClick={() => deleteReservation(res.id)} className="text-[#5C574F] hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB 2: Manual Reservation */}
          <TabsContent value="manual">
            <div className="max-w-4xl mx-auto">
              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6 mb-6">
                <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-2 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-[#C84B31]" />
                  Inserisci Prenotazione Telefonica
                </h3>
                <p className="text-sm text-[#5C574F]">Usa questo form per inserire prenotazioni ricevute al telefono.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6">
                    <h4 className="font-medium text-[#1C1A17] mb-4">1. Seleziona Data</h4>
                    <div className="flex justify-center">
                      <CalendarComponent
                        mode="single"
                        selected={selectedManualDate}
                        onSelect={(date) => { setSelectedManualDate(date); setSelectedManualTime(null); }}
                        className="rounded-xl border border-[#E8E1D5] bg-[#FDFBF7] p-4"
                      />
                    </div>
                  </div>

                  {selectedManualDate && (
                    <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6">
                      <h4 className="font-medium text-[#1C1A17] mb-2">2. Seleziona Orario</h4>
                      <p className="text-sm text-[#5C574F] mb-4">{formatDateDisplay(selectedManualDate)}</p>
                      {loadingManualSlots ? (
                        <div className="text-center py-4">
                          <div className="w-6 h-6 border-2 border-[#C84B31] border-t-transparent rounded-full animate-spin mx-auto"></div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 gap-2">
                          {manualAvailability.filter(s => s.available).map((slot) => (
                            <button
                              key={slot.time}
                              onClick={() => setSelectedManualTime(slot.time)}
                              className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                                selectedManualTime === slot.time
                                  ? 'bg-[#C84B31] text-white'
                                  : 'bg-[#FDFBF7] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white border border-[#E8E1D5]'
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6">
                  <h4 className="font-medium text-[#1C1A17] mb-4">3. Dati Cliente</h4>
                  <form onSubmit={handleManualReservation} className="space-y-4">
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                        <User className="w-4 h-4 text-[#C84B31]" />Nome *
                      </label>
                      <Input
                        type="text"
                        required
                        value={manualForm.name}
                        onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                        placeholder="Nome cliente"
                        className="bg-[#FDFBF7] border-[#E8E1D5]"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                        <Phone className="w-4 h-4 text-[#C84B31]" />Telefono *
                      </label>
                      <Input
                        type="tel"
                        required
                        value={manualForm.phone}
                        onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                        placeholder="Numero telefono"
                        className="bg-[#FDFBF7] border-[#E8E1D5]"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-[#1C1A17] mb-2">
                        <Users className="w-4 h-4 text-[#C84B31]" />Persone *
                      </label>
                      <div className="flex items-center gap-4">
                        <button type="button" onClick={() => setManualForm({ ...manualForm, guests: Math.max(1, manualForm.guests - 1) })}
                          className="w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#E8E1D5] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white transition-colors">-</button>
                        <span className="text-xl font-medium text-[#1C1A17] w-8 text-center">{manualForm.guests}</span>
                        <button type="button" onClick={() => setManualForm({ ...manualForm, guests: Math.min(20, manualForm.guests + 1) })}
                          className="w-10 h-10 rounded-full bg-[#FDFBF7] border border-[#E8E1D5] text-[#1C1A17] hover:bg-[#C84B31] hover:text-white transition-colors">+</button>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-[#1C1A17] mb-2 block">Note (opzionale)</label>
                      <Textarea
                        value={manualForm.notes}
                        onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
                        placeholder="Richieste speciali..."
                        className="bg-[#FDFBF7] border-[#E8E1D5] min-h-[80px]"
                      />
                    </div>
                    {selectedManualDate && selectedManualTime && (
                      <div className="bg-[#FDFBF7] rounded-lg p-4 border border-[#E8E1D5]">
                        <p className="text-sm font-medium text-[#1C1A17] mb-1">Riepilogo:</p>
                        <p className="text-sm text-[#5C574F]">{formatDateDisplay(selectedManualDate)} alle {selectedManualTime}</p>
                        <p className="text-sm text-[#5C574F]">{manualForm.guests} persone</p>
                      </div>
                    )}
                    <Button
                      type="submit"
                      disabled={submittingManual || !selectedManualDate || !selectedManualTime || !manualForm.name || !manualForm.phone}
                      className="w-full bg-[#C84B31] hover:bg-[#A63C26] py-6"
                    >
                      {submittingManual ? 'Inserimento...' : <><Plus className="w-5 h-5 mr-2" />Inserisci Prenotazione</>}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: Block Slots */}
          <TabsContent value="block-slots">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6">
                <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-4">Seleziona Data</h3>
                <div className="flex justify-center">
                  <CalendarComponent
                    mode="single"
                    selected={selectedBlockDate}
                    onSelect={setSelectedBlockDate}
                    className="rounded-xl border border-[#E8E1D5] bg-[#FDFBF7] p-4"
                  />
                </div>
              </div>

              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6">
                <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-2">Gestisci Orari</h3>
                {selectedBlockDate ? (
                  <>
                    <p className="text-[#5C574F] mb-4">{formatDateDisplay(selectedBlockDate)}</p>
                    {loadingSlots ? (
                      <div className="text-center py-8">
                        <div className="w-8 h-8 border-2 border-[#C84B31] border-t-transparent rounded-full animate-spin mx-auto"></div>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[400px] overflow-y-auto">
                        {availability.map((slot) => (
                          <div
                            key={slot.time}
                            className={`flex items-center justify-between p-3 rounded-lg border ${
                              slot.blocked ? 'bg-red-50 border-red-200' : 'bg-[#FDFBF7] border-[#E8E1D5]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Clock className={`w-4 h-4 ${slot.blocked ? 'text-red-500' : 'text-[#5C574F]'}`} />
                              <span className={`font-medium ${slot.blocked ? 'text-red-700' : 'text-[#1C1A17]'}`}>{slot.time}</span>
                              {slot.blocked && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">BLOCCATO</span>}
                              {!slot.blocked && <span className="text-xs text-[#5C574F]">{slot.remaining_capacity} posti</span>}
                            </div>
                            {slot.blocked ? (
                              <Button size="sm" variant="outline" onClick={() => unblockSlot(slot.time)} className="border-green-300 text-green-600 hover:bg-green-50">
                                <Unlock className="w-4 h-4 mr-1" />Sblocca
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => blockSlot(slot.time)} className="border-red-300 text-red-600 hover:bg-red-50">
                                <Lock className="w-4 h-4 mr-1" />Blocca
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12 text-[#5C574F]">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Seleziona una data dal calendario</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-sm text-yellow-800">
                <strong>Nota:</strong> Bloccando un orario, i clienti non potranno prenotare per quell'ora in quella data.
              </p>
            </div>
          </TabsContent>

          {/* TAB 4: Settings */}
          <TabsContent value="settings">
            <div className="max-w-xl mx-auto">
              <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-2xl p-6 md:p-8">
                <h3 className="font-['Cormorant_Garamond'] text-2xl font-medium text-[#1C1A17] mb-6 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-[#C84B31]" />
                  Impostazioni
                </h3>

                {/* Change Password Section */}
                <div className="border-t border-[#E8E1D5] pt-6">
                  <h4 className="font-medium text-[#1C1A17] mb-4 flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-[#C84B31]" />
                    Cambia Password
                  </h4>
                  
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-[#1C1A17] mb-2 block">Password attuale</label>
                      <Input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-[#FDFBF7] border-[#E8E1D5]"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-[#1C1A17] mb-2 block">Nuova password</label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-[#FDFBF7] border-[#E8E1D5]"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-[#1C1A17] mb-2 block">Conferma nuova password</label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-[#FDFBF7] border-[#E8E1D5]"
                        required
                      />
                    </div>
                    
                    {changePasswordError && (
                      <p className="text-red-500 text-sm">{changePasswordError}</p>
                    )}
                    {changePasswordSuccess && (
                      <p className="text-green-600 text-sm">Password cambiata con successo!</p>
                    )}
                    
                    <Button
                      type="submit"
                      disabled={changingPassword}
                      className="w-full bg-[#C84B31] hover:bg-[#A63C26]"
                    >
                      {changingPassword ? 'Aggiornamento...' : 'Cambia Password'}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
        </>
      )}
    </main>
  );
};

export default AdminReservationsPage;
