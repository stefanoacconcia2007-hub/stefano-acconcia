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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Plus, Globe } from 'lucide-react';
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
    let totalInvested = 0;
    let totalAccumulated = 0;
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
      },
    };
  }, [periods, oneTimeInvestments]);

  return (
    <div className="min-h-screen bg-white" data-testid="pac-calculator-app">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="app-title">
              {t('appTitle')}
            </h1>
            <p className="text-gray-500 text-sm" data-testid="app-subtitle">
              {t('appSubtitle')}
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2" data-testid="language-selector">
                <Globe className="h-4 w-4 text-gray-600" />
                <span className="text-lg">{languages.find(l => l.code === language)?.flag}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {languages.map((lang) => (
                <DropdownMenuItem
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className="gap-2 cursor-pointer"
                  data-testid={`lang-${lang.code}`}
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span>{lang.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border border-gray-200 shadow-sm" data-testid="total-invested">
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500 mb-2">{t('totalInvested')}</p>
              <p className="text-4xl font-bold text-gray-900">€{summary.totalInvested}</p>
            </CardContent>
          </Card>
          <Card className="border border-gray-200 shadow-sm" data-testid="total-interest">
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500 mb-2">{t('interestEarned')}</p>
              <p className="text-4xl font-bold text-emerald-600">€{summary.totalInterest}</p>
            </CardContent>
          </Card>
          <Card className="border border-gray-200 shadow-sm" data-testid="final-capital">
            <CardContent className="pt-6">
              <p className="text-sm text-gray-500 mb-2">{t('finalCapital')}</p>
              <p className="text-4xl font-bold text-gray-900">€{summary.finalCapital}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-1 space-y-6">
            {/* Periods Card */}
            <Card className="border border-gray-200 shadow-sm" data-testid="periods-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">{t('periods')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-[400px] pr-4">
                  {periods.map((period, index) => (
                    <div
                      key={period.id}
                      className="p-4 mb-3 border border-gray-200 rounded-lg bg-white hover:border-gray-300 transition-colors"
                      data-testid={`period-${index}`}
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-sm text-gray-900">{t('period')} {index + 1}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePeriod(period.id)}
                          disabled={periods.length === 1}
                          className="h-8 w-8 p-0 hover:bg-gray-100"
                          data-testid={`remove-period-${index}`}
                        >
                          <X className="h-4 w-4 text-gray-400" />
                        </Button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs text-gray-500">{t('duration')}</Label>
                          <Input
                            type="number"
                            value={period.months}
                            onChange={(e) => updatePeriod(period.id, 'months', e.target.value)}
                            className="mt-1 border-gray-200 focus:border-gray-900"
                            data-testid={`period-months-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">{t('annualRate')}</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={period.annualRate}
                            onChange={(e) => updatePeriod(period.id, 'annualRate', e.target.value)}
                            className="mt-1 border-gray-200 focus:border-gray-900"
                            data-testid={`period-rate-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">{t('monthlyContribution')}</Label>
                          <Input
                            type="number"
                            value={period.monthlyContribution}
                            onChange={(e) =>
                              updatePeriod(period.id, 'monthlyContribution', e.target.value)
                            }
                            className="mt-1 border-gray-200 focus:border-gray-900"
                            data-testid={`period-contribution-${index}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
                <Button 
                  onClick={addPeriod} 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full"
                  data-testid="add-period-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addPeriod')}
                </Button>
              </CardContent>
            </Card>

            {/* One-Time Investments Card */}
            <Card className="border border-gray-200 shadow-sm" data-testid="one-time-investments-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">{t('oneTimeInvestments')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="h-[200px] pr-4">
                  {oneTimeInvestments.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">{t('noInvestments')}</p>
                  ) : (
                    oneTimeInvestments.map((inv, index) => (
                      <div
                        key={inv.id}
                        className="p-3 mb-2 border border-gray-200 rounded-lg bg-white hover:border-gray-300 transition-colors"
                        data-testid={`one-time-investment-${index}`}
                      >
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="font-semibold text-sm text-gray-900">{t('investment')} {index + 1}</h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOneTimeInvestment(inv.id)}
                            className="h-8 w-8 p-0 hover:bg-gray-100"
                            data-testid={`remove-one-time-${index}`}
                          >
                            <X className="h-4 w-4 text-gray-400" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <Label className="text-xs text-gray-500">{t('month')}</Label>
                            <Input
                              type="number"
                              min="1"
                              value={inv.month}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'month', e.target.value)
                              }
                              className="mt-1 border-gray-200 focus:border-gray-900"
                              data-testid={`one-time-month-${index}`}
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-gray-500">{t('amount')}</Label>
                            <Input
                              type="number"
                              value={inv.amount}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'amount', e.target.value)
                              }
                              className="mt-1 border-gray-200 focus:border-gray-900"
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
                  className="w-full border-2 border-purple-400 text-purple-600 hover:bg-purple-50 rounded-full"
                  data-testid="add-one-time-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addInvestment')}
                </Button>
              </CardContent>
            </Card>

            {/* Save/Load Card */}
            <Card className="border border-gray-200 shadow-sm" data-testid="save-load-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">{t('saveLoan')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500">{t('planName')}</Label>
                  <Input
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder={t('planPlaceholder')}
                    className="mt-1 border-gray-200 focus:border-gray-900"
                    data-testid="plan-name-input"
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={savePlan} 
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full"
                    data-testid="save-plan-btn"
                  >
                    {t('save')}
                  </Button>
                  <Button
                    onClick={() => setShowSidebar(!showSidebar)}
                    variant="outline"
                    className="flex-1 border-2 border-emerald-400 text-emerald-600 hover:bg-emerald-50 rounded-full"
                    data-testid="load-plan-btn"
                  >
                    {t('load')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Chart */}
          <div className="lg:col-span-2">
            <Card className="border border-gray-200 shadow-sm" data-testid="chart-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">{t('projection')}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={500}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      stroke="#9ca3af"
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      axisLine={{ stroke: '#e5e7eb' }}
                    />
                    <YAxis
                      stroke="#9ca3af"
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                      axisLine={{ stroke: '#e5e7eb' }}
                    />
                    <Tooltip
                      formatter={(value) => `€${value}`}
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}
                      labelStyle={{ color: '#374151', fontWeight: 600 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="invested"
                      stroke="#6b7280"
                      strokeWidth={2}
                      dot={false}
                      name={t('invested')}
                    />
                    <Line
                      type="monotone"
                      dataKey="accumulated"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={false}
                      name={t('accumulated')}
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
          className="fixed inset-0 bg-black bg-opacity-30 z-50"
          onClick={() => setShowSidebar(false)}
          data-testid="sidebar-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-96 bg-white shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
            data-testid="sidebar"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{t('savedPlans')}</h2>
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
                <p className="text-gray-400 text-center py-8">{t('noSavedPlans')}</p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 border border-gray-200 rounded-lg mb-3 hover:border-gray-300 transition-colors"
                    data-testid={`saved-plan-${plan.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {plan.periods.length} {plan.periods.length > 1 ? t('periods_count_plural') : t('periods_count')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadPlan(plan)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-full"
                          data-testid={`load-saved-plan-${plan.id}`}
                        >
                          {t('load')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deletePlan(plan.id)}
                          className="h-8 w-8 p-0 hover:bg-gray-100"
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
