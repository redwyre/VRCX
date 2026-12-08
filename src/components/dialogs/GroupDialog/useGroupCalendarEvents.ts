import { computed } from 'vue';
import type { ComputedRef, Ref } from 'vue';

/**
 * Composable for filtering group calendar events into past and upcoming,
 * and updating follow state on individual events.
 *
 * @param groupDialog - Reactive ref to the group dialog state
 * @returns
 */
export function useGroupCalendarEvents(groupDialog: Ref): {
    pastCalenderEvents: ComputedRef<any[]>;
    upcomingCalenderEvents: ComputedRef<any[]>;
    updateFollowingCalendarData: (event: any) => void;
} {
    const pastCalenderEvents = computed((): any[] => {
        if (!groupDialog.value.calendar) {
            return [];
        }
        const now = Date.now();
        const series = new Set();
        const sortedEvents = [...groupDialog.value.calendar].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
        return sortedEvents
            .filter((event) => {
                const eventEnd = new Date(event.endsAt).getTime();
                if (event.seriesId) {
                    if (series.has(event.seriesId)) {
                        return false;
                    }
                    if (eventEnd < now) {
                        series.add(event.seriesId);
                    }
                }
                return eventEnd < now;
            })
            .reverse();
    });

    const upcomingCalenderEvents = computed((): any[] => {
        if (!groupDialog.value.calendar) {
            return [];
        }
        const now = Date.now();
        const series = new Set();
        const sortedEvents = [...groupDialog.value.calendar].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
        return sortedEvents
            .filter((event) => {
                const eventEnd = new Date(event.endsAt).getTime();
                if (event.seriesId) {
                    if (series.has(event.seriesId)) {
                        return false;
                    }
                    if (eventEnd >= now) {
                        series.add(event.seriesId);
                    }
                }
                return eventEnd >= now;
            })
            .reverse();
    });

    /**
     * @param event
     */
    function updateFollowingCalendarData(event: any): void {
        const calendar = groupDialog.value.calendar;
        for (let i = 0; i < calendar.length; i++) {
            if (calendar[i].id === (event as any).id) {
                calendar[i] = {
                    ...calendar[i],
                    ...event
                };
                break;
            }
        }
    }

    return {
        pastCalenderEvents,
        upcomingCalenderEvents,
        updateFollowingCalendarData
    };
}
