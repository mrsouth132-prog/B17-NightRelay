"""Standalone view of the classroom prototype's input and handover rules.

No engine assets required. Times are in seconds.
"""
from typing import Iterable


def replies(presses: Iterable[float]) -> list[float]:
    """Planned responses for one knock sequence, excluding frame/audio latency."""
    accepted = []
    last = -1.0
    for t in presses:
        if t < 0 or t < last:
            raise ValueError("Expected increasing, non-negative times")
        last = t
        if accepted and t - accepted[-1] > 0.720:
            break
        if len(accepted) < 5 and (not accepted or t - accepted[-1] > 0.118):
            accepted.append(t)
    if not accepted:
        return []
    return [round(accepted[-1] + 0.720 + 0.197 + t - accepted[0], 6) for t in accepted]


def service_available(west_open: bool, shutter_down: bool, moving: bool) -> bool:
    """West must actually be open. A rising shutter still blocks a bed."""
    return west_open and not shutter_down and not moving


def exit_state(boarded: bool, arrived: bool, operator: bool, held: float) -> str:
    """Can the rear door close, and which handover did the game record?"""
    if arrived and not boarded:
        raise ValueError("Cannot hand over a bed that has not reached the ground floor")
    if boarded and not arrived:
        return "blocked"
    if arrived and operator:
        return "two"
    if held < 1.6:
        return "confirm"
    return "bed" if arrived else ("crew" if operator else "alone")
