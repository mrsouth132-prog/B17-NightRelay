import csv
from pathlib import Path
from itertools import product
import unittest

from signals import exit_state, replies, service_available


class Relay(unittest.TestCase):
    def test_timeline(self):
        path = Path(__file__).resolve().parent.parent / 'data' / 'knock.csv'
        with path.open(encoding='utf-8-sig') as stream:
            rows = list(csv.reader(stream))[1:]
        self.assertEqual(replies(float(row[1]) for row in rows), [float(row[2]) for row in rows])

    def test_input_limits(self):
        self.assertEqual(replies([]), [])
        self.assertEqual(replies([0, 0.118, 0.2, 0.8]), [1.717, 1.917, 2.517])
        self.assertEqual(replies([0, 0.721]), [0.917])
        self.assertEqual(len(replies([0, .2, .4, .6, .8, 1.])), 5)
        with self.assertRaises(ValueError):
            replies([0.4, 0.1])

    def test_west_gate(self):
        opened = [s for s in product([True, False], repeat=3) if service_available(*s)]
        self.assertEqual(opened, [(True, False, False)])

    def test_handover(self):
        for patient, operator, label in [(1,1,'two'), (1,0,'bed'), (0,1,'crew'), (0,0,'alone')]:
            self.assertEqual(exit_state(patient, patient, operator, 1.6), label)
        self.assertEqual(exit_state(True, False, True, 2), 'blocked')
        self.assertEqual(exit_state(True, True, True, 0), 'two')
        self.assertEqual(exit_state(False, False, True, 1.59), 'confirm')
        with self.assertRaises(ValueError):
            exit_state(False, True, True, 2)


if __name__ == '__main__':
    unittest.main()
