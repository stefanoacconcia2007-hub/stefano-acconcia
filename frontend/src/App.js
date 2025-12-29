import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend,
} from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus, Globe, TrendingUp, Wallet, DollarSign, Calendar, Sparkles } from 'lucide-react';
import ModulPACLogo from './components/Logo';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from './hooks/useLanguage';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const languages = [
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
];

function App() {
  const { language, setLanguage, t } = useLanguage();
  const [initialCapital, setInitialCapital] = useState('');
  const [periods, setPeriods] = useState([
    { id: '1', months: '', annualRate: '', monthlyContribution: '' },
  ]);
  const [oneTimeInvestments, setOneTimeInvestments] = useState([]);
  const [savedPlans, setSavedPlans] = useState([]);
  const [planName, setPlanName] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);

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
      alert(t('savePlanPrompt'));
      return;
    }

    try {
      await axios.post(`${API}/plans`, {
        name: planName,
        periods,
        oneTimeInvestments,
      });
      alert(t('planSaved'));
      setPlanName('');
      loadPlans();
    } catch (error) {
      console.error('Error saving plan:', error);
      alert(t('planSaveError'));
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
        months: '',
        annualRate: '',
        monthlyContribution: '',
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
        month: '',
        amount: '',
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

  const { chartData, summary } = useMemo(() => {
    const totalMonths = periods.reduce((sum, p) => sum + (parseFloat(p.months) || 0), 0);
    const data = [];
    let totalInvested = parseFloat(initialCapital) || 0;
    let totalAccumulated = parseFloat(initialCapital) || 0;
    let currentPeriodIndex = 0;
    let monthsInCurrentPeriod = 0;

    for (let month = 0; month <= totalMonths; month++) {
      while (
        currentPeriodIndex < periods.length &&
        monthsInCurrentPeriod >= (parseFloat(periods[currentPeriodIndex].months) || 0)
      ) {
        monthsInCurrentPeriod = 0;
        currentPeriodIndex++;
      }

      const currentPeriod = periods[currentPeriodIndex];

      if (month > 0 && currentPeriod) {
        const contribution = parseFloat(currentPeriod.monthlyContribution) || 0;
        totalInvested += contribution;
        totalAccumulated += contribution;

        const oneTimeForThisMonth = oneTimeInvestments.filter((inv) => inv.month === month);
        oneTimeForThisMonth.forEach((inv) => {
          const amount = parseFloat(inv.amount) || 0;
          totalInvested += amount;
          totalAccumulated += amount;
        });

        const annualRate = parseFloat(currentPeriod.annualRate) || 0;
        const monthlyRate = annualRate / 12 / 100;
        totalAccumulated *= 1 + monthlyRate;

        monthsInCurrentPeriod++;
      }

      data.push({
        month,
        invested: parseFloat(totalInvested.toFixed(2)),
        accumulated: parseFloat(totalAccumulated.toFixed(2)),
        capitalGainPercent: totalInvested > 0 ? parseFloat(((totalAccumulated - totalInvested) / totalInvested * 100).toFixed(2)) : 0,
      });
    }

    const totalInterest = totalAccumulated - totalInvested;
    const capitalGainPercent = totalInvested > 0 ? ((totalInterest / totalInvested) * 100).toFixed(2) : '0.00';

    return {
      chartData: data,
      summary: {
        totalInvested: totalInvested.toFixed(2),
        totalInterest: totalInterest.toFixed(2),
        finalCapital: totalAccumulated.toFixed(2),
        totalMonths: totalMonths,
        capitalGainPercent: capitalGainPercent,
      },
    };
  }, [periods, oneTimeInvestments, initialCapital]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" data-testid="pac-calculator-app">
      {/* Animated background pattern */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute inset-0 bg-grid-pattern animate-grid"></div>
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-8">
        {/* Header with gradient */}
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl shadow-lg animate-bounce-subtle">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent" data-testid="app-title">
              {t('appTitle')}
            </h1>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowSidebar(!showSidebar)}
              className="bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 h-16 px-8 font-bold text-base"
              data-testid="load-plan-btn"
            >
              {t('load')}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-2 border-gray-200 rounded-xl shadow-sm hover:shadow-md" data-testid="language-selector">
                  <Globe className="h-4 w-4 text-emerald-600 mr-2" />
                  <span className="text-base">{languages.find(l => l.code === language)?.flag}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className="gap-2 cursor-pointer"
                    data-testid={`lang-${lang.code}`}
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span className="text-sm">{lang.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Initial Capital with gradient border */}
        <div className="mb-12 max-w-md mx-auto">
          <Label className="block text-center text-xs uppercase tracking-wider text-emerald-600 font-semibold mb-3">
            Capitale Iniziale
          </Label>
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 rounded-2xl opacity-30 group-hover:opacity-50 blur transition-all duration-300"></div>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl text-emerald-600">€</span>
              <Input
                type="number"
                min="0"
                value={initialCapital}
                onChange={(e) => {
                  const value = parseFloat(e.target.value);
                  setInitialCapital(value >= 0 ? value : 0);
                }}
                className="text-center text-4xl font-bold h-20 border-2 border-emerald-300 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 bg-white shadow-lg"
                placeholder="0"
                autoFocus
                data-testid="initial-capital-input"
              />
            </div>
          </div>
        </div>

        {/* Summary Cards with gradients and animations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          <Card className="border-0 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden" data-testid="final-capital">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <CardContent className="pt-6 pb-6 relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-emerald-100 font-medium mb-2">{t('finalCapital')}</p>
              <p className="text-3xl font-bold text-white">€{summary.finalCapital}</p>
            </CardContent>
          </Card>

          <Card className="border-0 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-blue-500 to-indigo-600 text-white overflow-hidden" data-testid="total-invested">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <CardContent className="pt-6 pb-6 relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                  <Wallet className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-blue-100 font-medium mb-2">{t('totalInvested')}</p>
              <p className="text-3xl font-bold text-white">€{summary.totalInvested}</p>
            </CardContent>
          </Card>

          <Card className="border-0 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-purple-500 to-pink-600 text-white overflow-hidden" data-testid="total-interest">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <CardContent className="pt-6 pb-6 relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-purple-100 font-medium mb-2">{t('interestEarned')}</p>
              <p className="text-3xl font-bold text-white">€{summary.totalInterest}</p>
              <p className="text-sm font-semibold text-purple-100 mt-2">+{summary.capitalGainPercent}%</p>
            </CardContent>
          </Card>

          <Card className="border-0 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-gradient-to-br from-orange-500 to-red-600 text-white overflow-hidden" data-testid="total-duration">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
            <CardContent className="pt-6 pb-6 relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-orange-100 font-medium mb-2">Durata Totale</p>
              <p className="text-3xl font-bold text-white">{summary.totalMonths} {t('months').toLowerCase()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart with gradient */}
        <Card className="border-0 rounded-2xl shadow-xl mb-12 bg-white/80 backdrop-blur-sm" data-testid="chart-card">
          <CardContent className="pt-8 pb-6">
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6b7280" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6b7280" stopOpacity={0.05}/>
                  </linearGradient>
                  <linearGradient id="colorAccumulated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" opacity={0.3} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#94a3b8"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={false}
                  label={{ value: 'Capitale (€)', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 11 } }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#f59e0b"
                  tick={{ fill: '#f59e0b', fontSize: 11 }}
                  axisLine={false}
                  label={{ value: 'Capital Gain (%)', angle: 90, position: 'insideRight', style: { fill: '#f59e0b', fontSize: 11 } }}
                />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === 'capitalGainPercent') {
                      return [`${value}%`, 'Capital Gain %'];
                    }
                    return [`€${value}`, name];
                  }}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    padding: '12px 16px'
                  }}
                  labelStyle={{ color: '#1e293b', fontWeight: 600, marginBottom: '8px' }}
                />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="invested"
                  stroke="#6b7280"
                  strokeWidth={2.5}
                  fill="url(#colorInvested)"
                  name={t('invested')}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="accumulated"
                  stroke="#10b981"
                  strokeWidth={3}
                  fill="url(#colorAccumulated)"
                  name={t('accumulated')}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="capitalGainPercent"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  name="Capital Gain %"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Configuration with gradient cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-0 rounded-2xl shadow-lg bg-white/80 backdrop-blur-sm" data-testid="periods-card">
            <CardContent className="pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></span>
                {t('periods')}
              </h3>
              <ScrollArea className="h-[300px] pr-3">
                {periods.map((period, index) => (
                  <div
                    key={period.id}
                    className="p-5 mb-3 border-2 border-emerald-100 rounded-xl bg-gradient-to-br from-white to-emerald-50 hover:border-emerald-300 transition-all duration-200 hover:shadow-md"
                    data-testid={`period-${index}`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-semibold text-emerald-700">{t('period')} {index + 1}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePeriod(period.id)}
                        disabled={periods.length === 1}
                        className="h-12 w-12 p-0 bg-gradient-to-br from-red-400 to-pink-500 hover:from-red-500 hover:to-pink-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200"
                        data-testid={`remove-period-${index}`}
                      >
                        <X className="h-6 w-6 text-white" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs text-emerald-600 font-medium mb-1">{t('duration')}</Label>
                        <Input
                          type="number"
                          value={period.months}
                          onChange={(e) => updatePeriod(period.id, 'months', e.target.value)}
                          className="h-9 border-emerald-200 rounded-lg focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          data-testid={`period-months-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-emerald-600 font-medium mb-1">Tasso %</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={period.annualRate}
                          onChange={(e) => updatePeriod(period.id, 'annualRate', e.target.value)}
                          className="h-9 border-emerald-200 rounded-lg focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          data-testid={`period-rate-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-emerald-600 font-medium mb-1">€/mese</Label>
                        <Input
                          type="number"
                          value={period.monthlyContribution}
                          onChange={(e) =>
                            updatePeriod(period.id, 'monthlyContribution', e.target.value)
                          }
                          className="h-9 border-emerald-200 rounded-lg focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          data-testid={`period-contribution-${index}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </ScrollArea>
              <Button 
                onClick={addPeriod} 
                className="w-full mt-4 bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl h-20 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 text-lg font-bold"
                data-testid="add-period-btn"
              >
                <Plus className="h-6 w-6 mr-2" />
                {t('addPeriod')}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 rounded-2xl shadow-lg bg-white/80 backdrop-blur-sm" data-testid="one-time-investments-card">
            <CardContent className="pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></span>
                {t('oneTimeInvestments')}
              </h3>
              <ScrollArea className="h-[300px] pr-3">
                {oneTimeInvestments.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">{t('noInvestments')}</p>
                ) : (
                  oneTimeInvestments.map((inv, index) => (
                    <div
                      key={inv.id}
                      className="p-4 mb-3 border-2 border-purple-100 rounded-xl bg-gradient-to-br from-white to-purple-50 hover:border-purple-300 transition-all duration-200 hover:shadow-md"
                      data-testid={`one-time-investment-${index}`}
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold text-purple-700">{t('investment')} {index + 1}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeOneTimeInvestment(inv.id)}
                          className="h-12 w-12 p-0 bg-gradient-to-br from-red-400 to-pink-500 hover:from-red-500 hover:to-pink-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200"
                          data-testid={`remove-one-time-${index}`}
                        >
                          <X className="h-6 w-6 text-white" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-purple-600 font-medium mb-1">{t('month')}</Label>
                          <Input
                            type="number"
                            min="1"
                            value={inv.month}
                            onChange={(e) =>
                              updateOneTimeInvestment(inv.id, 'month', e.target.value)
                            }
                            className="h-9 border-purple-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                            data-testid={`one-time-month-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-purple-600 font-medium mb-1">{t('amount')}</Label>
                          <Input
                            type="number"
                            value={inv.amount}
                            onChange={(e) =>
                              updateOneTimeInvestment(inv.id, 'amount', e.target.value)
                            }
                            className="h-9 border-purple-200 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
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
                className="w-full mt-4 bg-gradient-to-br from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-2xl h-20 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 text-lg font-bold"
                data-testid="add-one-time-btn"
              >
                <Plus className="h-6 w-6 mr-2" />
                {t('addInvestment')}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Save Plan with gradient button */}
        <div className="mt-8 max-w-md mx-auto">
          <Input
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder={t('planPlaceholder')}
            className="mb-3 border-2 border-emerald-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 shadow-sm"
            data-testid="plan-name-input"
          />
          <Button 
            onClick={savePlan} 
            className="w-full bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white rounded-2xl h-20 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 font-bold text-lg"
            data-testid="save-plan-btn"
          >
            <Sparkles className="h-6 w-6 mr-2" />
            {t('save')}
          </Button>
        </div>
      </div>

      {/* Sidebar with blur effect */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          onClick={() => setShowSidebar(false)}
          data-testid="sidebar-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-80 bg-white/90 backdrop-blur-md shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
            data-testid="sidebar"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{t('savedPlans')}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSidebar(false)}
                className="h-9 w-9 p-0 bg-gradient-to-br from-gray-400 to-gray-600 hover:from-gray-500 hover:to-gray-700 text-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200"
              >
                <X className="h-5 w-5 text-white" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100vh-100px)]">
              {savedPlans.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">{t('noSavedPlans')}</p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 border-2 border-emerald-100 rounded-xl mb-3 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-200"
                    data-testid={`saved-plan-${plan.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-sm">{plan.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {plan.periods.length} {plan.periods.length > 1 ? t('periods_count_plural') : t('periods_count')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadPlan(plan)}
                          className="bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl px-6 py-3 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 font-bold"
                          data-testid={`load-saved-plan-${plan.id}`}
                        >
                          {t('load')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deletePlan(plan.id)}
                          className="h-12 w-12 p-0 bg-gradient-to-br from-red-400 to-pink-500 hover:from-red-500 hover:to-pink-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-110 active:scale-95 transition-all duration-200"
                          data-testid={`delete-saved-plan-${plan.id}`}
                        >
                          <X className="h-6 w-6 text-white" />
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
