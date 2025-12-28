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
} from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus, Globe, TrendingUp, Wallet, DollarSign, Calendar } from 'lucide-react';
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
  const [initialCapital, setInitialCapital] = useState(0);
  const [periods, setPeriods] = useState([
    { id: '1', months: 12, annualRate: 5, monthlyContribution: 100 },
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

  const { chartData, summary } = useMemo(() => {
    const totalMonths = periods.reduce((sum, p) => sum + p.months, 0);
    const data = [];
    let totalInvested = initialCapital;
    let totalAccumulated = initialCapital;
    let currentPeriodIndex = 0;
    let monthsInCurrentPeriod = 0;

    for (let month = 0; month <= totalMonths; month++) {
      while (
        currentPeriodIndex < periods.length &&
        monthsInCurrentPeriod >= periods[currentPeriodIndex].months
      ) {
        monthsInCurrentPeriod = 0;
        currentPeriodIndex++;
      }

      const currentPeriod = periods[currentPeriodIndex];

      if (month > 0 && currentPeriod) {
        totalInvested += currentPeriod.monthlyContribution;
        totalAccumulated += currentPeriod.monthlyContribution;

        const oneTimeForThisMonth = oneTimeInvestments.filter((inv) => inv.month === month);
        oneTimeForThisMonth.forEach((inv) => {
          totalInvested += inv.amount;
          totalAccumulated += inv.amount;
        });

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
        totalMonths: totalMonths,
      },
    };
  }, [periods, oneTimeInvestments, initialCapital]);

  return (
    <div className="min-h-screen bg-white" data-testid="pac-calculator-app">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900" data-testid="app-title">
              {t('appTitle')}
            </h1>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowSidebar(!showSidebar)}
              variant="outline"
              className="border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              data-testid="load-plan-btn"
            >
              {t('load')}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border border-gray-200 rounded-lg" data-testid="language-selector">
                  <Globe className="h-4 w-4 text-gray-400 mr-2" />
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

        {/* Initial Capital - Centro, grande, focus immediato */}
        <div className="mb-12 max-w-md mx-auto">
          <Label className="block text-center text-xs uppercase tracking-wider text-gray-400 font-light mb-3">
            Capitale Iniziale
          </Label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl text-gray-400">€</span>
            <Input
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(parseFloat(e.target.value) || 0)}
              className="text-center text-4xl font-bold h-20 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              placeholder="0"
              autoFocus
              data-testid="initial-capital-input"
            />
          </div>
        </div>

        {/* Summary Cards - 4 carte */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <Card className="border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow" data-testid="final-capital">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-light mb-2">{t('finalCapital')}</p>
              <p className="text-2xl font-bold text-gray-900">€{summary.finalCapital}</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow" data-testid="total-invested">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <Wallet className="h-5 w-5 text-gray-600" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-light mb-2">{t('totalInvested')}</p>
              <p className="text-2xl font-bold text-gray-900">€{summary.totalInvested}</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow" data-testid="total-interest">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-light mb-2">{t('interestEarned')}</p>
              <p className="text-2xl font-bold text-emerald-600">€{summary.totalInterest}</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow" data-testid="total-duration">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-gray-600" />
                </div>
              </div>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-light mb-2">Durata Totale</p>
              <p className="text-2xl font-bold text-gray-900">{summary.totalMonths} {t('months').toLowerCase()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart Section */}
        <Card className="border border-gray-100 rounded-xl shadow-sm mb-12" data-testid="chart-card">
          <CardContent className="pt-8 pb-6">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#e5e7eb"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  stroke="#e5e7eb"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => `€${value}`}
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                  }}
                  labelStyle={{ color: '#374151', fontWeight: 500 }}
                />
                <Line
                  type="monotone"
                  dataKey="accumulated"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={false}
                  name={t('accumulated')}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Configuration Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Periods */}
          <Card className="border border-gray-100 rounded-xl shadow-sm" data-testid="periods-card">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('periods')}</h3>
              <ScrollArea className="h-[300px] pr-3">
                {periods.map((period, index) => (
                  <div
                    key={period.id}
                    className="p-5 mb-3 border border-gray-100 rounded-lg bg-gray-50"
                    data-testid={`period-${index}`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-medium text-gray-900">{t('period')} {index + 1}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removePeriod(period.id)}
                        disabled={periods.length === 1}
                        className="h-7 w-7 p-0 hover:bg-white"
                        data-testid={`remove-period-${index}`}
                      >
                        <X className="h-4 w-4 text-gray-400" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs text-gray-400 font-light mb-1">{t('duration')}</Label>
                        <Input
                          type="number"
                          value={period.months}
                          onChange={(e) => updatePeriod(period.id, 'months', e.target.value)}
                          className="h-9 border-gray-200 rounded-lg"
                          data-testid={`period-months-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400 font-light mb-1">Tasso %</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={period.annualRate}
                          onChange={(e) => updatePeriod(period.id, 'annualRate', e.target.value)}
                          className="h-9 border-gray-200 rounded-lg"
                          data-testid={`period-rate-${index}`}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400 font-light mb-1">€/mese</Label>
                        <Input
                          type="number"
                          value={period.monthlyContribution}
                          onChange={(e) =>
                            updatePeriod(period.id, 'monthlyContribution', e.target.value)
                          }
                          className="h-9 border-gray-200 rounded-lg"
                          data-testid={`period-contribution-${index}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </ScrollArea>
              <Button 
                onClick={addPeriod} 
                className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg h-11 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                data-testid="add-period-btn"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('addPeriod')}
              </Button>
            </CardContent>
          </Card>

          {/* One-Time Investments */}
          <Card className="border border-gray-100 rounded-xl shadow-sm" data-testid="one-time-investments-card">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">{t('oneTimeInvestments')}</h3>
              <ScrollArea className="h-[300px] pr-3">
                {oneTimeInvestments.length === 0 ? (
                  <p className="text-sm text-gray-300 text-center py-8">{t('noInvestments')}</p>
                ) : (
                  oneTimeInvestments.map((inv, index) => (
                    <div
                      key={inv.id}
                      className="p-4 mb-3 border border-gray-100 rounded-lg bg-gray-50"
                      data-testid={`one-time-investment-${index}`}
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-medium text-gray-900">{t('investment')} {index + 1}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeOneTimeInvestment(inv.id)}
                          className="h-7 w-7 p-0 hover:bg-white"
                          data-testid={`remove-one-time-${index}`}
                        >
                          <X className="h-4 w-4 text-gray-400" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-gray-400 font-light mb-1">{t('month')}</Label>
                          <Input
                            type="number"
                            min="1"
                            value={inv.month}
                            onChange={(e) =>
                              updateOneTimeInvestment(inv.id, 'month', e.target.value)
                            }
                            className="h-9 border-gray-200 rounded-lg"
                            data-testid={`one-time-month-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400 font-light mb-1">{t('amount')}</Label>
                          <Input
                            type="number"
                            value={inv.amount}
                            onChange={(e) =>
                              updateOneTimeInvestment(inv.id, 'amount', e.target.value)
                            }
                            className="h-9 border-gray-200 rounded-lg"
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
                className="w-full mt-4 border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 rounded-lg h-11 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                data-testid="add-one-time-btn"
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('addInvestment')}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Save Plan */}
        <div className="mt-8 max-w-md mx-auto">
          <Input
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder={t('planPlaceholder')}
            className="mb-3 border-gray-200 rounded-lg"
            data-testid="plan-name-input"
          />
          <Button 
            onClick={savePlan} 
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg h-11 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            data-testid="save-plan-btn"
          >
            {t('save')}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-10 z-50"
          onClick={() => setShowSidebar(false)}
          data-testid="sidebar-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-80 bg-white shadow-lg p-6"
            onClick={(e) => e.stopPropagation()}
            data-testid="sidebar"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">{t('savedPlans')}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSidebar(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-5 w-5 text-gray-400" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100vh-100px)]">
              {savedPlans.length === 0 ? (
                <p className="text-gray-300 text-center py-8 text-sm">{t('noSavedPlans')}</p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 border border-gray-100 rounded-lg mb-3 hover:bg-gray-50"
                    data-testid={`saved-plan-${plan.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm">{plan.name}</h3>
                        <p className="text-xs text-gray-400 mt-1">
                          {plan.periods.length} {plan.periods.length > 1 ? t('periods_count_plural') : t('periods_count')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadPlan(plan)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs rounded-lg px-3 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
                          data-testid={`load-saved-plan-${plan.id}`}
                        >
                          {t('load')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deletePlan(plan.id)}
                          className="h-8 w-8 p-0"
                          data-testid={`delete-saved-plan-${plan.id}`}
                        >
                          <X className="h-4 w-4 text-gray-400" />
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
