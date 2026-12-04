
import React, { useState, useContext, useEffect } from 'react'
import UserLayout from '../../layout/UserLayout'
import WeeklyStatsOverview from '../../components/WeeklyStatsOverview'
import { motion } from 'motion/react'
import {
  Sparkles,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Bot,
  Lightbulb,
  ArrowRight,
  Trophy,
  Target,
  Loader2,
  RefreshCw
} from 'lucide-react'

import AiChatbot from '../../components/AiCoachChatBot'
import { HabitTrackingContext } from '../../context/HabitTrackingContext'

const WeeklyInsights = () => {
  const BASE_URL = import.meta.env.VITE_BACKEND_URL

  // Get Monday of the selected week
  const getMonday = (date) => {
    const d = new Date(date)
    const day = d.getDay()

    d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
    d.setHours(0, 0, 0, 0)

    return d
  }

  // States
  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date())
  )

  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(false)

  const { userHabitTrackingData } = useContext(HabitTrackingContext)

  // Calculate week end
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  weekEnd.setHours(23, 59, 59, 999)

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }

  // Change selected week
  const changeWeek = (direction) => {
    setWeekStart(prev => {
      const newDate = new Date(prev)

      newDate.setDate(newDate.getDate() + direction * 7)

      return newDate
    })
  }

  // Check current week
  const isCurrentWeek =
    weekStart.getTime() === getMonday(new Date()).getTime()

  // Clear previous insights when week changes
  useEffect(() => {
    setInsights(null)
  }, [weekStart])

  // Generate AI weekly insights
  const handleGetInsights = async () => {

    try {
      setLoading(true)

      const response = await fetch(`${BASE_URL}/user/ai-insights`, {
        method: 'POST',
        credentials: 'include',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          weekStart: weekStart.toISOString(),
          weekEnd: weekEnd.toISOString(),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Failed to generate weekly insights'
        )
      }

      // Handle JSON string or already parsed object
      const parsedInsights =
        typeof data.message === 'string'
          ? JSON.parse(data.message)
          : data.message

      // Validate response structure
      if (
        !parsedInsights ||
        typeof parsedInsights.weeklySummary !== 'string' ||
        !Array.isArray(parsedInsights.weeklyWins) ||
        !Array.isArray(parsedInsights.focusForNextWeek)
      ) {
        throw new Error('Invalid AI insights response')
      }

      setInsights(parsedInsights)

    } catch (error) {

      console.error('Weekly insights error:', error)

      setInsights({
        weeklySummary:
          'Unable to generate your weekly summary. Please try again.',

        weeklyWins: [
          'Your weekly achievements could not be retrieved.',
          'Please check your habit tracking data.',
          'Try generating your insights again.'
        ],

        focusForNextWeek: [
          'Review your habit tracking records.',
          'Make sure your habits have tracking entries.',
          'Try generating your weekly insights again.'
        ]
      })

    } finally {
      setLoading(false)
    }
  }

  return (
    <UserLayout>

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ================================= */}
        {/* HEADER */}
        {/* ================================= */}

        <motion.div
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          animate={{
            opacity: 1,
            filter: 'blur(0px)',
            transition: {
              duration: 0.3,
              ease: 'easeInOut'
            }
          }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full"
        >

          {/* LEFT HEADER */}

          <div className="flex flex-col gap-1">

            <div className="flex items-center gap-3 flex-wrap">

              <h1 className="text-3xl font-bold tracking-tight text-[#272323]">
                Weekly Insights
              </h1>

              <span className="border border-green-500 rounded-full px-3 py-1 bg-green-100 text-xs text-green-600 font-medium">
                AI Powered
              </span>

            </div>

            <p className="text-sm text-neutral-500">
              Your personal habit performance report
            </p>

          </div>


          {/* RIGHT HEADER - WEEK SELECTOR */}

          <div className="flex items-center gap-1 border border-neutral-200 rounded-xl px-2 py-2 bg-white shadow-sm w-fit">

            <button
              onClick={() => changeWeek(-1)}
              className="p-1.5 rounded-lg hover:bg-neutral-100 transition"
              title="Previous week"
            >
              <ChevronLeft size={18} className="text-neutral-600" />
            </button>

            <div className="flex items-center gap-2 px-2 min-w-[150px] justify-center">

              <CalendarDays size={17} className="text-neutral-600" />

              <span className="text-sm font-medium text-neutral-700 whitespace-nowrap">
                {formatDate(weekStart)} – {formatDate(weekEnd)}
              </span>

            </div>

            <button
              onClick={() => changeWeek(1)}
              disabled={isCurrentWeek}
              className="p-1.5 rounded-lg hover:bg-neutral-100 transition disabled:opacity-30 disabled:cursor-not-allowed"
              title="Next week"
            >
              <ChevronRight size={18} className="text-neutral-600" />
            </button>

          </div>

        </motion.div>


        {/* ================================= */}
        {/* WEEKLY STATS */}
        {/* ================================= */}

        <WeeklyStatsOverview
          weekStart={weekStart}
          weekEnd={weekEnd}
        />


        {/* ================================= */}
        {/* BEFORE GENERATING AI INSIGHTS */}
        {/* ================================= */}

        {!insights && (

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-2xl border border-[#f3dfb8] bg-gradient-to-r from-[#fffaf0] via-[#fff6e5] to-[#fff9ed] p-6 sm:p-8"
          >

            {/* Background decoration */}

            <div className="absolute top-0 right-0 w-48 h-48 bg-yellow-200/20 rounded-full blur-3xl" />

            <div className="relative flex flex-col sm:flex-row items-center gap-6">

              {/* AI Illustration */}

              <div className="shrink-0 relative">

                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-br from-[#fce7bd] to-[#fff2d7] flex items-center justify-center relative">

                  <Bot
                    size={76}
                    strokeWidth={1.4}
                    className="text-indigo-900"
                  />

                  <div className="absolute -top-3 -right-3 bg-yellow-300 rounded-full p-3 shadow-md">

                    <Lightbulb
                      size={27}
                      className="text-yellow-800"
                    />

                  </div>

                  <Sparkles
                    size={22}
                    className="absolute top-1 left-1 text-yellow-500"
                  />

                  <Sparkles
                    size={18}
                    className="absolute bottom-3 right-1 text-yellow-500"
                  />

                </div>

              </div>


              {/* Banner Content */}

              <div className="flex-1 text-center sm:text-left">

                <h2 className="text-xl sm:text-2xl font-bold text-[#292421]">
                  Make smarter decisions
                  <br className="hidden sm:block" />
                  with AI-powered insights!
                </h2>

                <p className="text-sm text-neutral-600 mt-2 max-w-lg leading-relaxed">
                  Get personalized insights about your habit patterns,
                  identify improvement areas, and celebrate your wins.
                </p>


                {/* Generate Button */}

                <button
                  onClick={handleGetInsights}
                  disabled={
                    loading ||
                    !userHabitTrackingData ||
                    userHabitTrackingData.length === 0
                  }
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-red-500 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >

                  {loading ? (

                    <>
                      <Loader2 size={17} className="animate-spin" />

                      Analysing your habits...

                    </>

                  ) : (

                    <>
                      <Sparkles size={17} />

                      Generate AI Insights

                      <ArrowRight size={17} />
                    </>

                  )}

                </button>


                {!userHabitTrackingData?.length && (

                  <p className="text-xs text-neutral-500 mt-2">
                    Start tracking your habits to generate insights.
                  </p>

                )}

              </div>

            </div>

          </motion.div>

        )}


        {/* ================================= */}
        {/* AFTER GENERATING AI INSIGHTS */}
        {/* ================================= */}

        {insights && (

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >

            {/* ================================= */}
            {/* WEEKLY SUMMARY */}
            {/* ================================= */}

            <div className="relative overflow-hidden rounded-2xl border border-[#f3dfb8] bg-gradient-to-r from-[#fffaf0] to-[#fff6e5] p-5 sm:p-6">

              <div className="flex items-start gap-4">

                {/* Summary Icon */}

                <div className="shrink-0 w-12 h-12 rounded-full bg-[#fff0bc] flex items-center justify-center">

                  <Sparkles
                    size={24}
                    className="text-amber-600"
                  />

                </div>


                {/* Summary Content */}

                <div className="flex-1 min-w-0">

                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">

                    <h2 className="text-lg font-bold text-[#292421]">
                      Your AI Weekly Summary
                    </h2>

                    <span className="rounded-full bg-yellow-300 px-3 py-1 text-xs font-semibold text-yellow-950">
                      Weekly Report
                    </span>

                  </div>

                  <p className="text-sm text-neutral-700 leading-7">
                    {insights.weeklySummary}
                  </p>

                </div>

              </div>

            </div>


            {/* ================================= */}
            {/* WEEKLY WINS + NEXT WEEK FOCUS */}
            {/* ================================= */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">


              {/* WEEKLY WINS */}

              <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">

                <div className="flex items-center gap-3 mb-5">

                  <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">

                    <Trophy
                      size={22}
                      className="text-amber-500"
                    />

                  </div>

                  <div>

                    <h3 className="font-bold text-neutral-800">
                      Weekly Wins
                    </h3>

                    <p className="text-xs text-neutral-500">
                      Celebrate your achievements
                    </p>

                  </div>

                </div>


                <div className="space-y-4">

                  {insights.weeklyWins.map((win, index) => (

                    <div
                      key={index}
                      className="flex items-start gap-3"
                    >

                      <div className="shrink-0 w-7 h-7 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">

                        {index + 1}

                      </div>

                      <p className="text-sm text-neutral-700 leading-6 pt-0.5">
                        {win}
                      </p>

                    </div>

                  ))}

                </div>

              </div>


              {/* FOCUS FOR NEXT WEEK */}

              <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">

                <div className="flex items-center gap-3 mb-5">

                  <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center">

                    <Target
                      size={22}
                      className="text-purple-600"
                    />

                  </div>

                  <div>

                    <h3 className="font-bold text-neutral-800">
                      Focus for Next Week
                    </h3>

                    <p className="text-xs text-neutral-500">
                      Small steps towards improvement
                    </p>

                  </div>

                </div>


                <div className="space-y-4">

                  {insights.focusForNextWeek.map((focus, index) => (

                    <div
                      key={index}
                      className="flex items-start gap-3"
                    >

                      <div className="shrink-0 w-7 h-7 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xs font-bold">

                        {index + 1}

                      </div>

                      <p className="text-sm text-neutral-700 leading-6 pt-0.5">
                        {focus}
                      </p>

                    </div>

                  ))}

                </div>

              </div>

            </div>


            {/* ================================= */}
            {/* REGENERATE INSIGHTS */}
            {/* ================================= */}

            <div className="flex justify-end">

              <button
                onClick={handleGetInsights}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-purple-200 text-purple-700 text-sm font-medium hover:bg-purple-50 transition disabled:opacity-50"
              >

                {loading ? (

                  <Loader2
                    size={16}
                    className="animate-spin"
                  />

                ) : (

                  <RefreshCw size={16} />

                )}

                {loading
                  ? 'Regenerating...'
                  : 'Regenerate Insights'}

              </button>

            </div>

          </motion.div>

        )}

      </div>

      {/* AI Chatbot */}

      <AiChatbot />

    </UserLayout>
  )
}

export default WeeklyInsights
