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
import { Trash2, Plus, Save, FolderOpen, TrendingUp, Wallet, PiggyBank, Globe } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4" data-testid="pac-calculator-app">
      <div className="max-w-7xl mx-auto">
        {/* Header with Language Selector */}
        <div className="text-center mb-8 relative">
          <div className="absolute top-0 right-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 shadow-lg hover:shadow-xl transition-shadow" data-testid="language-selector">
                  <Globe className="h-4 w-4" />
                  {languages.find(l => l.code === language)?.flag}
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
          
          <div className="inline-block">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3 animate-fade-in" data-testid="app-title">
              {t('appTitle')}
            </h1>
            <div className="h-1 w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-full mb-3"></div>
          </div>
          <p className="text-gray-600 text-lg" data-testid="app-subtitle">
            {t('appSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-1 space-y-6">
            {/* Periods Card */}
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-indigo-500" data-testid="periods-card">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
                <CardTitle className="flex items-center gap-2 text-indigo-700">
                  <TrendingUp className="h-5 w-5" />
                  {t('periods')}
                </CardTitle>
                <CardDescription>{t('periodsDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <ScrollArea className="h-[300px] pr-4">
                  {periods.map((period, index) => (
                    <div
                      key={period.id}
                      className="p-4 border-2 rounded-xl mb-3 bg-gradient-to-br from-white to-indigo-50 hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                      data-testid={`period-${index}`}
                    >
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-sm text-indigo-700">{t('period')} {index + 1}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePeriod(period.id)}
                          disabled={periods.length === 1}
                          className="hover:bg-red-50"
                          data-testid={`remove-period-${index}`}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">{t('duration')}</Label>
                          <Input
                            type="number"
                            value={period.months}
                            onChange={(e) => updatePeriod(period.id, 'months', e.target.value)}
                            className="h-9 mt-1 border-indigo-200 focus:border-indigo-500"
                            data-testid={`period-months-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">{t('annualRate')}</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={period.annualRate}
                            onChange={(e) => updatePeriod(period.id, 'annualRate', e.target.value)}
                            className="h-9 mt-1 border-indigo-200 focus:border-indigo-500"
                            data-testid={`period-rate-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">{t('monthlyContribution')}</Label>
                          <Input
                            type="number"
                            value={period.monthlyContribution}
                            onChange={(e) =>
                              updatePeriod(period.id, 'monthlyContribution', e.target.value)
                            }
                            className="h-9 mt-1 border-indigo-200 focus:border-indigo-500"
                            data-testid={`period-contribution-${index}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
                <Button 
                  onClick={addPeriod} 
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
                  data-testid="add-period-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addPeriod')}
                </Button>
              </CardContent>
            </Card>

            {/* One-Time Investments Card */}
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-purple-500" data-testid="one-time-investments-card">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2 text-purple-700">
                  <Wallet className="h-5 w-5" />
                  {t('oneTimeInvestments')}
                </CardTitle>
                <CardDescription>{t('oneTimeDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <ScrollArea className="h-[200px] pr-4">
                  {oneTimeInvestments.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">{t('noInvestments')}</p>
                  ) : (
                    oneTimeInvestments.map((inv, index) => (
                      <div
                        key={inv.id}
                        className="p-3 border-2 rounded-xl mb-2 bg-gradient-to-br from-white to-purple-50 hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                        data-testid={`one-time-investment-${index}`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-bold text-sm text-purple-700">{t('investment')} {index + 1}</h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOneTimeInvestment(inv.id)}
                            className="hover:bg-red-50"
                            data-testid={`remove-one-time-${index}`}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <Label className="text-xs font-semibold text-gray-600">{t('month')}</Label>
                            <Input
                              type="number"
                              min="1"
                              value={inv.month}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'month', e.target.value)
                              }
                              className="h-8 mt-1 border-purple-200 focus:border-purple-500"
                              data-testid={`one-time-month-${index}`}
                            />
                          </div>
                          <div>
                            <Label className="text-xs font-semibold text-gray-600">{t('amount')}</Label>
                            <Input
                              type="number"
                              value={inv.amount}
                              onChange={(e) =>
                                updateOneTimeInvestment(inv.id, 'amount', e.target.value)
                              }
                              className="h-8 mt-1 border-purple-200 focus:border-purple-500"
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
                  className="w-full border-2 border-purple-300 hover:bg-purple-50 hover:border-purple-400 transition-all"
                  data-testid="add-one-time-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t('addInvestment')}
                </Button>
              </CardContent>
            </Card>

            {/* Save/Load Card */}
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-pink-500" data-testid="save-load-card">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-rose-50">
                <CardTitle className="flex items-center gap-2 text-pink-700">
                  <PiggyBank className="h-5 w-5" />
                  {t('saveLoan')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-6">
                <div>
                  <Label className="font-semibold text-gray-700">{t('planName')}</Label>
                  <Input
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder={t('planPlaceholder')}
                    className="mt-2 border-pink-200 focus:border-pink-500"
                    data-testid="plan-name-input"
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={savePlan} 
                    className="flex-1 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 shadow-lg hover:shadow-xl transition-all"
                    data-testid="save-plan-btn"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {t('save')}
                  </Button>
                  <Button
                    onClick={() => setShowSidebar(!showSidebar)}
                    variant="outline"
                    className="flex-1 border-2 border-pink-300 hover:bg-pink-50 hover:border-pink-400 transition-all"
                    data-testid="load-plan-btn"
                  >
                    <FolderOpen className="h-4 w-4 mr-2" />
                    {t('load')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Chart and Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary Card */}
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-green-500" data-testid="summary-card">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="text-green-700">{t('summary')}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-3 gap-4">
                  <div 
                    className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105" 
                    data-testid="total-invested"
                  >
                    <p className="text-sm text-gray-600 font-semibold mb-2">{t('totalInvested')}</p>
                    <p className="text-3xl font-bold text-blue-600">€{summary.totalInvested}</p>
                  </div>
                  <div 
                    className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105" 
                    data-testid="total-interest"
                  >
                    <p className="text-sm text-gray-600 font-semibold mb-2">{t('interestEarned')}</p>
                    <p className="text-3xl font-bold text-green-600">€{summary.totalInterest}</p>
                  </div>
                  <div 
                    className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105" 
                    data-testid="final-capital"
                  >
                    <p className="text-sm text-gray-600 font-semibold mb-2">{t('finalCapital')}</p>
                    <p className="text-3xl font-bold text-purple-600">€{summary.finalCapital}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Chart Card */}
            <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-indigo-500" data-testid="chart-card">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                <CardTitle className="text-indigo-700">{t('projection')}</CardTitle>
                <CardDescription>{t('projectionDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ResponsiveContainer width="100%" height={450}>
                  <LineChart data={chartData}>
                    <defs>
                      <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorAccumulated" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" opacity={0.5} />
                    <XAxis
                      dataKey="month"
                      label={{ value: t('months'), position: 'insideBottom', offset: -5, style: { fontWeight: 'bold' } }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      label={{ value: t('capital'), angle: -90, position: 'insideLeft', style: { fontWeight: 'bold' } }}
                      stroke="#6b7280"
                    />
                    <Tooltip
                      formatter={(value) => `€${value}`}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: '2px solid #e0e0e0',
                        borderRadius: '12px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Legend 
                      wrapperStyle={{ paddingTop: '20px' }}
                      iconType="line"
                    />
                    <Line
                      type="monotone"
                      dataKey="invested"
                      stroke="#3b82f6"
                      name={t('invested')}
                      strokeWidth={3}
                      dot={false}
                      fill="url(#colorInvested)"
                    />
                    <Line
                      type="monotone"
                      dataKey="accumulated"
                      stroke="#10b981"
                      name={t('accumulated')}
                      strokeWidth={3}
                      dot={false}
                      fill="url(#colorAccumulated)"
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
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 transition-opacity duration-300"
          onClick={() => setShowSidebar(false)}
          data-testid="sidebar-overlay"
        >
          <div
            className="absolute right-0 top-0 h-full w-96 bg-gradient-to-br from-white to-indigo-50 shadow-2xl p-6 transform transition-transform duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
            data-testid="sidebar"
          >
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6">
              {t('savedPlans')}
            </h2>
            <ScrollArea className="h-[calc(100vh-100px)]">
              {savedPlans.length === 0 ? (
                <p className="text-gray-500 text-center py-8">{t('noSavedPlans')}</p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 border-2 rounded-xl mb-3 bg-white hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:shadow-lg transition-all duration-200"
                    data-testid={`saved-plan-${plan.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">{plan.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {plan.periods.length} {plan.periods.length > 1 ? t('periods_count_plural') : t('periods_count')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => loadPlan(plan)}
                          className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md"
                          data-testid={`load-saved-plan-${plan.id}`}
                        >
                          {t('load')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deletePlan(plan.id)}
                          className="hover:bg-red-50"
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
