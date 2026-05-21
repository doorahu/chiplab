"""Simple VCD (Value Change Dump) parser for waveform display."""

import re
from typing import Dict, List, Tuple


def parse_vcd(vcd_text: str) -> Dict[str, List[Tuple[int, str]]]:
    """
    Parse VCD file content and return signal data.
    Returns: {signal_name: [(time, value), ...]}
    """
    if not vcd_text.strip():
        return {}

    signals = {}  # id -> name
    waveforms = {}  # name -> [(time, value)]
    current_time = 0

    # Parse header to get signal names
    scope_stack = []
    in_definitions = True

    for line in vcd_text.split('\n'):
        line = line.strip()

        if not line:
            continue

        if line.startswith('$scope'):
            parts = line.split()
            if len(parts) >= 3:
                scope_stack.append(parts[2])

        elif line.startswith('$upscope'):
            if scope_stack:
                scope_stack.pop()

        elif line.startswith('$var'):
            parts = line.split()
            if len(parts) >= 5:
                var_id = parts[3]
                var_name = parts[4]
                full_name = '.'.join(scope_stack + [var_name]) if scope_stack else var_name
                signals[var_id] = full_name
                waveforms[full_name] = []

        elif line.startswith('$enddefinitions'):
            in_definitions = False

        elif not in_definitions:
            # Parse value changes
            if line.startswith('#'):
                try:
                    current_time = int(line[1:])
                except ValueError:
                    pass

            elif line.startswith('b') or line.startswith('B'):
                # Binary vector value: bVALUE ID
                match = re.match(r'[bB]([01xzXZ]+)\s+(.+)', line)
                if match:
                    value = match.group(1)
                    var_id = match.group(2)
                    if var_id in signals:
                        name = signals[var_id]
                        # Convert binary to integer for display
                        try:
                            int_val = int(value, 2)
                            waveforms[name].append((current_time, str(int_val)))
                        except ValueError:
                            waveforms[name].append((current_time, value))

            elif len(line) >= 2 and line[0] in '01xzXZ':
                # Scalar value: VALUE_ID
                value = line[0]
                var_id = line[1:]
                if var_id in signals:
                    name = signals[var_id]
                    waveforms[name].append((current_time, value))

    return waveforms


def vcd_to_json(vcd_text: str) -> dict:
    """Convert VCD to JSON format suitable for frontend rendering."""
    waveforms = parse_vcd(vcd_text)

    result = {
        "signals": [],
        "endtime": 0,
    }

    for name, changes in waveforms.items():
        if not changes:
            continue

        max_time = max(t for t, _ in changes) if changes else 0
        result["endtime"] = max(result["endtime"], max_time)

        # Determine if signal is a bus (multi-bit) or scalar
        is_bus = any(len(v) > 1 or v not in '01xz' for _, v in changes)

        result["signals"].append({
            "name": name,
            "type": "bus" if is_bus else "wire",
            "changes": [{"time": t, "value": v} for t, v in changes],
        })

    return result
