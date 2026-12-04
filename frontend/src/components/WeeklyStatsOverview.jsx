import { Calendar, Flame, Target, TrendingUp } from 'lucide-react'
import React, { useContext, useMemo } from 'react'
import { AuthContext } from '../context/AuthContext'
import { HabitTrackingContext } from '../context/HabitTrackingContext'
import { DateTime } from 'luxon'
import { motion } from 'motion/react'

const toDateTime = (value) => {
    if (!value) return null
    if (DateTime.isDateTime(value)) return value
    if (value instanceof Date) return DateTime.fromJSDate(value)
    const dt = DateTime.fromISO(String(value))
    return dt.isValid ? dt : null
}

const WeeklyStatsOverview = ({ weekStart, weekEnd }) => {
    const { habitData } = useContext(AuthContext)
    const { userHabitTrackingData } = useContext(HabitTrackingContext)

    const activeHabits = (habitData || []).filter((f) => f.is_active)
    const totalHabits = activeHabits.length

    const completedTracks = (userHabitTrackingData || []).filter(
        (f) => f.status === true
    )

    const weekStartDate = (toDateTime(weekStart) || DateTime.local()).startOf('week')
    const weekEndDate = (toDateTime(weekEnd) || weekStartDate).endOf('week')

    const countCompletedBetween = (start, end) =>
        completedTracks.filter((f) => {
            const d = toDateTime(f.date)
            return d && d >= start.startOf('day') && d <= end.endOf('day')
        }).length

    const calculateRate = (start, end) => {
        const days = Math.round(end.endOf('day').diff(start.startOf('day'), 'days').days)
        const possible = totalHabits * days
        const done = countCompletedBetween(start, end)
        return possible > 0 ? Math.min((done / possible) * 100, 100) : 0
    }

    const habitCompletedByWeek = countCompletedBetween(weekStartDate, weekEndDate)
    const currentWeekRate = calculateRate(weekStartDate, weekEndDate)

    const lastWeekRate = calculateRate(
        weekStartDate.minus({ weeks: 1 }),
        weekEndDate.minus({ weeks: 1 })
    )

    let performanceIncrease = 0
    if (lastWeekRate > 0) {
        performanceIncrease = ((currentWeekRate - lastWeekRate) / lastWeekRate) * 100
    } else if (currentWeekRate > 0) {
        performanceIncrease = 100
    }

    const weekstartForm = `${weekStartDate.year}-${weekStartDate.month}-${weekStartDate.day}`
    const weekendAt = `${weekEndDate.year}-${weekEndDate.month}-${weekEndDate.day}`

    return (
    <div className='grid grid-cols-2 lg:grid-cols-4 gap-4'>
            <motion.div
            initial = {{
                y : -25,
                opacity : 0
            }}
            animate ={{
                opacity : 1,
                y : 0,
                transition : {
                    duration : 0.3,
                    ease : "easeInOut"
                }
            }}
            className='flex flex-col items-start justify-start px-5 py-4 border border-neutral-300 bg-[#fefffe] gap-3 shadow-sm'>
                <div className='p-2 bg-[#ec3e55] text-white shadow-inner'>
                    <Flame />
                </div>
                <div className='flex items-center gap-2'>
                    <h1 className='text-3xl leading-tight font-semibold flex-row items-end'>{currentWeekRate.toFixed(1)}<span className='text-sm text-neutral-600'>%</span></h1>
                </div>
                <h1 className='text-sm text-neutral-500 tracking-wide leading-4 lg:leading-2'>Completion Rate</h1>
            </motion.div>
            <motion.div
            initial = {{
                y : -25,
                opacity : 0
            }}
            animate ={{
                opacity : 1,
                y : 0,
                transition : {
                    duration : 0.3,
                    delay : 0.1,
                    ease : "easeInOut"
                }
            }}
            className='flex flex-col items-start justify-start px-5 py-4 border border-neutral-300 bg-[#fefffe] gap-3 shadow-sm'>
                <div className='p-2 bg-[#49bc95] text-white shadow-inner'>
                    <Target />
                </div>
                <div className='flex items-center gap-2'>
                    <h1 className='text-3xl leading-tight font-semibold flex-row items-end'>{habitCompletedByWeek}</h1>
                </div>
                <h1 className='text-sm text-neutral-500 tracking-wide leading-4 lg:leading-2'>Habit Completed by Week</h1>
            </motion.div>
            <motion.div
            initial = {{
                y : -25,
                opacity : 0
            }}
            animate ={{
                opacity : 1,
                y : 0,
                transition : {
                    duration : 0.3,
                    delay : 0.2,
                    ease : "easeInOut"
                }
            }}
            className='flex flex-col items-start justify-start px-5 py-4 border border-neutral-300 bg-[#fefffe] gap-3 shadow-sm'>
                <div className='p-2 bg-[#f0c613] text-white shadow-inner'>
                    <TrendingUp />
                </div>
                <div className='flex items-center gap-2'>
                    <h1 className='text-3xl leading-tight font-semibold flex-row items-end'>{performanceIncrease.toFixed(1)}<span className='text-sm text-neutral-600'>% increase</span></h1>
                </div>
                <h1 className='text-sm text-neutral-500 tracking-wide leading-2'>Performance Increase</h1>
            </motion.div>
            <motion.div
            initial = {{
                y : -25,
                opacity : 0
            }}
            animate ={{
                opacity : 1,
                y : 0,
                transition : {
                    duration : 0.3,
                    delay : 0.3,
                    ease : "easeInOut"
                }
            }}
            className='flex flex-col items-start justify-start px-5 py-4 border border-neutral-300 bg-[#fefffe] gap-3 shadow-sm'>
                <div className='p-2 bg-[#2c303b] text-white shadow-inner'>
                    <Calendar />
                </div>
                <div className='flex items-center gap-2'>
                    <h1 className='text-3xl leading-tight font-semibold flex-row items-end'>{totalHabits}</h1>
                </div>
                <h1 className='text-sm text-neutral-500 tracking-wide leading-2'>Total Habits</h1>
            </motion.div>
        </div>
  )
}

export default WeeklyStatsOverview
