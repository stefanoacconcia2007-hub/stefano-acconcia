import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, Save, FolderOpen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [periods, setPeriods] = useState([
    { id: '1', months: 12, annualRate: 5, monthlyContribution: 100 },
  ]);
  const [oneTimeInvestments, setOneTimeInvestments] = useState([]);
  const [savedPlans, setSavedPlans] = useState([]);
  const [planName, setPlanName] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);

  // Load saved plans on mount
  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await axios.get(`${API}/plans`);
      setSavedPlans(response.data);
    } catch (error) {
      console.error('Error loading plans:', error);
    }
  };

  const savePlan = async () => {
    if (!planName.trim()) {
      alert('Per favore, inserisci un nome per il piano');
      return;
    }

    try {
      await axios.post(`${API}/plans`, {
        name: planName,
        periods,
        oneTimeInvestments,
      });
      alert('Piano salvato con successo!');
      setPlanName('');
      loadPlans();
    } catch (error) {
      console.error('Error saving plan:', error);
      alert('Errore nel salvataggio del piano');
    }
  };

  const loadPlan = (plan) => {
    setPeriods(plan.periods);
    setOneTimeInvestments(plan.oneTimeInvestments || []);
    setPlanName(plan.name);
    setShowSidebar(false);
  };

  const deletePlan = async (planId) => {
    try {
      await axios.delete(`${API}/plans/${planId}`);
      loadPlans();
    } catch (error) {
      console.error('Error deleting plan:', error);
    }
  };

  const addPeriod = () => {
    setPeriods([
      ...periods,
      {
        id: Date.now().toString(),
        months: 12,
        annualRate: 5,
        monthlyContribution: 100,
      },
    ]);
  };

  const removePeriod = (id) => {
    if (periods.length > 1) {
      setPeriods(periods.filter((p) => p.id !== id));
    }
  };

  const updatePeriod = (id, field, value) => {
    setPeriods(
      periods.map((p) => (p.id === id ? { ...p, [field]: parseFloat(value) || 0 } : p))
    );
  };

  const addOneTimeInvestment = () => {
    setOneTimeInvestments([
      ...oneTimeInvestments,
      {
        id: Date.now().toString(),
        month: 1,
        amount: 1000,
      },
    ]);
  };

  const removeOneTimeInvestment = (id) => {
    setOneTimeInvestments(oneTimeInvestments.filter((inv) => inv.id !== id));
  };

  const updateOneTimeInvestment = (id, field, value) => {
    setOneTimeInvestments(
      oneTimeInvestments.map((inv) =>
        inv.id === id ? { ...inv, [field]: parseFloat(value) || 0 } : inv
      )
    );
  };

  // Calculate investment projection
  const { chartData, summary } = useMemo(() => {
    const totalMonths = periods.reduce((sum, p) => sum + p.months, 0);
    const data = [];
    let totalInvested = 0;
    let totalAccumulated = 0;
    let currentPeriodIndex = 0;
    let monthsInCurrentPeriod = 0;

    for (let month = 0; month <= totalMonths; month++) {
      // Determine current period
      while (
        currentPeriodIndex < periods.length &&
        monthsInCurrentPeriod >= periods[currentPeriodIndex].months
      ) {
        monthsInCurrentPeriod = 0;
        currentPeriodIndex++;
      }

      const currentPeriod = periods[currentPeriodIndex];

      if (month > 0 && currentPeriod) {
        // Add monthly contribution
        totalInvested += currentPeriod.monthlyContribution;
        totalAccumulated += currentPeriod.monthlyContribution;

        // Add one-time investments
        const oneTimeForThisMonth = oneTimeInvestments.filter((inv) => inv.month === month);
        oneTimeForThisMonth.forEach((inv) => {
          totalInvested += inv.amount;
          totalAccumulated += inv.amount;
        });

        // Apply monthly interest
        const monthlyRate = currentPeriod.annualRate / 12 / 100;
        totalAccumulated *= 1 + monthlyRate;

        monthsInCurrentPeriod++;
      }

      data.push({
        month,
        invested: parseFloat(totalInvested.toFixed(2)),
        accumulated: parseFloat(totalAccumulated.toFixed(2)),
      });
    }

    const totalInterest = totalAccumulated - totalInvested;

    return {
      chartData: data,
      summary: {
        totalInvested: totalInvested.toFixed(2),
        totalInterest: totalInterest.toFixed(2),
        finalCapital: totalAccumulated.toFixed(2),
      },
    };
  }, [periods, oneTimeInvestments]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4" data-testid="pac-calculator-app">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="app-title">
            Calcolatore PAC Modulare
          </h1>
          <p className="text-gray-600" data-testid="app-subtitle">
            Pianifica i tuoi investimenti con periodi multipli e contributi una tantum
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-1 space-y-6">
            {/* Periods Card */}
            <Card data-testid="periods-card">
              <CardHeader>
                <CardTitle>Periodi di Investimento</CardTitle>
                <CardDescription>Configura i tuoi periodi PAC</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-[300px] pr-4">
                  {periods.map((period, index) => (
                    <div
                      key={period.id}
                      className="p-4 border rounded-lg mb-3 bg-white"
                      data-testid={`period-${index}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-sm">Periodo {index + 1}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePeriod(period.id)}
                          disabled={periods.length === 1}
                          data-testid={`remove-period-${index}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <Label className="text-xs">Durata (mesi)</Label>
                          <Input
                            type="number"
                            value={period.months}
                            onChange={(e) => updatePeriod(period.id, 'months', e.target.value)}
                            className="h-8"
                            data-testid={`period-months-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Tasso Annuale (%)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={period.annualRate}
                            onChange={(e) => updatePeriod(period.id, 'annualRate', e.target.value)}
                            className="h-8"
                            data-testid={`period-rate-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Contributo Mensile (€)</Label>
                          <Input
                            type="number"
                            value={period.monthlyContribution}
                            onChange={(e) =>
                              updatePeriod(period.id, 'monthlyContribution', e.target.value)
                            }
                            className="h-8"
                            data-testid={`period-contribution-${index}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
                <Button onClick={addPeriod} className="w-full" data-testid="add-period-btn">
                  <Plus className="h-4 w-4 mr-2" />
                  Aggiungi Periodo
                </Button>
              </CardContent>
            </Card>

            {/* One-Time Investments Card */}
            <Card data-testid="one-time-investments-card">
              <CardHeader>
                <CardTitle>Investimenti Una Tantum</CardTitle>
                <CardDescription>Aggiungi contributi extra</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-[200px] pr-4">
                  {oneTimeInvestments.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">Nessun investimento</p>
                  ) : (
                    oneTimeInvestments.map((inv, index) => (
                      <div
                        key={inv.id}
                        className="p-3 border rounded-lg mb-2 bg-white"
                        data-testid={`one-time-investment-${index}`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-sm">Investimento {index + 1}</h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOneTimeInvestment(inv.id)}
                            data-testid={`remove-one-time-${index}`}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <Label className="text-xs">Mese</Label>
                            <Input
                              type="number"
                              min="1"
                              value={inv.month}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'month', e.target.value)
                              }
                              className="h-8"
                              data-testid={`one-time-month-${index}`}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Importo (€)</Label>
                            <Input
                              type="number"
                              value={inv.amount}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'amount', e.target.value)
                              }
                              className="h-8"
                              data-testid={`one-time-amount-${index}`}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </ScrollArea>
                <Button
                  onClick={addOneTimeInvestment}
                  variant="outline"
                  className="w-full"
                  data-testid="add-one-time-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Aggiungi Investimento
                </Button>
              </CardContent>
            </Card>

            {/* Save/Load Card */}
            <Card data-testid="save-load-card">
              <CardHeader>
                <CardTitle>Salva/Carica Piano</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label>Nome Piano</Label>
                  <Input
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="Il mio piano PAC"
                    data-testid="plan-name-input"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={savePlan} className="flex-1" data-testid="save-plan-btn">
                    <Save className="h-4 w-4 mr-2" />
                    Salva
                  </Button>
                  <Button
                    onClick={() => setShowSidebar(!showSidebar)}
                    variant="outline"
                    className="flex-1"
                    data-testid="load-plan-btn"
                  >
                    <FolderOpen className="h-4 w-4 mr-2" />
                    Carica
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Chart and Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary Card */}
            <Card data-testid="summary-card">
              <CardHeader>
                <CardTitle>Riepilogo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg" data-testid="total-invested">
                    <p className="text-sm text-gray-600">Capitale Investito</p>
                    <p className="text-2xl font-bold text-blue-600">€{summary.totalInvested}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg" data-testid="total-interest">
                    <p className="text-sm text-gray-600">Interessi Maturati</p>
                    <p className="text-2xl font-bold text-green-600">€{summary.totalInterest}</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg" data-testid="final-capital">
                    <p className="text-sm text-gray-600">Capitale Finale</p>
                    <p className="text-2xl font-bold text-purple-600">€{summary.finalCapital}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Chart Card */}
            <Card data-testid="chart-card">
              <CardHeader>
                <CardTitle>Proiezione Investimento</CardTitle>
                <CardDescription>Crescita del capitale nel tempo</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis
                      dataKey="month"
                      label={{ value: 'Mesi', position: 'insideBottom', offset: -5 }}
                    />
                    <YAxis
                      label={{ value: 'Capitale (€)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                      formatter={(value) => `€${value}`}
                      contentStyle={{ backgroundColor: 'white', border: '1px solid #ccc' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="invested"
                      stroke="#3b82f6"
                      name="Investito"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="accumulated"
                      stroke="#10b981"
                      name="Accumulato"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Sidebar for saved plans */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => setShowSidebar(false)}
          data-testid="sidebar-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl p-6"
            onClick={(e) => e.stopPropagation()}
            data-testid="sidebar"
          >
            <h2 className="text-2xl font-bold mb-4">Piani Salvati</h2>
            <ScrollArea className="h-[calc(100vh-100px)]">
              {savedPlans.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Nessun piano salvato</p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 border rounded-lg mb-3 hover:bg-gray-50"
                    data-testid={`saved-plan-${plan.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold">{plan.name}</h3>
                        <p className="text-xs text-gray-500">
                          {plan.periods.length} periodo{plan.periods.length > 1 ? 'i' : ''}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadPlan(plan)}
                          data-testid={`load-saved-plan-${plan.id}`}
                        >
                          Carica
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deletePlan(plan.id)}
                          data-testid={`delete-saved-plan-${plan.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </ScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
