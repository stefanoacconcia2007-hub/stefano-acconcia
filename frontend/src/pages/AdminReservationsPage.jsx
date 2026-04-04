import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Phone, User, CheckCircle, XCircle, AlertCircle, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetchReservations();
  }, [filter, dateFilter]);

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

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('it-IT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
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

  // Group reservations by date
  const groupedReservations = reservations.reduce((groups, res) => {
    const date = res.date;
    if (!groups[date]) groups[date] = [];
    groups[date].push(res);
    return groups;
  }, {});

  return (
    <main className="pt-16 md:pt-20 pb-20 md:pb-0 min-h-screen bg-[#FDFBF7]" data-testid="admin-reservations-page">
      {/* Page Header */}
      <section className="bg-[#F4EFE6] border-b border-[#E8E1D5] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C84B31] font-semibold mb-4">
            Gestione
          </p>
          <h1 className="font-['Cormorant_Garamond'] text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1C1A17]">
            Prenotazioni
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        {/* Filters */}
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
                  filter === f.value
                    ? 'bg-[#C84B31] text-white'
                    : 'bg-[#F4EFE6] text-[#1C1A17] hover:bg-[#E8E1D5]'
                }`}
                data-testid={`filter-${f.value}`}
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
            data-testid="date-filter"
          />

          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="px-4 py-2 text-sm text-[#5C574F] hover:text-[#C84B31]"
            >
              Cancella filtro data
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-4">
            <p className="text-sm text-[#5C574F]">Totale</p>
            <p className="text-2xl font-semibold text-[#1C1A17]">{reservations.length}</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <p className="text-sm text-yellow-700">In attesa</p>
            <p className="text-2xl font-semibold text-yellow-800">
              {reservations.filter(r => r.status === 'pending').length}
            </p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-sm text-green-700">Confermate</p>
            <p className="text-2xl font-semibold text-green-800">
              {reservations.filter(r => r.status === 'confirmed').length}
            </p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700">Cancellate</p>
            <p className="text-2xl font-semibold text-red-800">
              {reservations.filter(r => r.status === 'cancelled').length}
            </p>
          </div>
        </div>

        {/* Reservations List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-[#C84B31] border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-[#5C574F]">Caricamento prenotazioni...</p>
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12 bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl">
            <AlertCircle className="w-12 h-12 text-[#5C574F] mx-auto mb-4" />
            <p className="text-[#5C574F]">Nessuna prenotazione trovata</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedReservations)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, dateReservations]) => (
                <div key={date}>
                  <h3 className="font-['Cormorant_Garamond'] text-xl font-medium text-[#1C1A17] mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#C84B31]" />
                    {formatDate(date)}
                    <span className="text-sm font-normal text-[#5C574F]">
                      ({dateReservations.length} prenotazioni)
                    </span>
                  </h3>

                  <div className="space-y-3">
                    {dateReservations
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .map((res) => (
                        <div
                          key={res.id}
                          className="bg-[#F4EFE6] border border-[#E8E1D5] rounded-xl p-4 md:p-6"
                          data-testid={`reservation-${res.id}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex-1 min-w-[200px]">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="font-medium text-[#1C1A17]">{res.name}</span>
                                {getStatusBadge(res.status)}
                              </div>

                              <div className="flex flex-wrap gap-4 text-sm text-[#5C574F]">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {res.time}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {res.guests} persone
                                </span>
                                <a href={`tel:${res.phone}`} className="flex items-center gap-1 hover:text-[#C84B31]">
                                  <Phone className="w-4 h-4" />
                                  {res.phone}
                                </a>
                              </div>

                              {res.notes && (
                                <p className="mt-2 text-sm text-[#5C574F] italic">
                                  Note: {res.notes}
                                </p>
                              )}
                            </div>

                            <div className="flex gap-2">
                              {res.status !== 'confirmed' && (
                                <Button
                                  size="sm"
                                  onClick={() => updateStatus(res.id, 'confirmed')}
                                  className="bg-green-600 hover:bg-green-700"
                                  data-testid={`confirm-${res.id}`}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Conferma
                                </Button>
                              )}
                              {res.status !== 'cancelled' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateStatus(res.id, 'cancelled')}
                                  className="border-red-300 text-red-600 hover:bg-red-50"
                                  data-testid={`cancel-${res.id}`}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Cancella
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteReservation(res.id)}
                                className="text-[#5C574F] hover:text-red-600 hover:bg-red-50"
                                data-testid={`delete-${res.id}`}
                              >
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
      </div>
    </main>
  );
};

export default AdminReservationsPage;
