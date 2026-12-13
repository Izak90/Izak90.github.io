import importlib.util
import sys
import unittest
from decimal import Decimal
from pathlib import Path

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('ranking', Path(__file__).with_name('build-internship-ranking.py'))
ranking = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ranking)


class RankingTests(unittest.TestCase):
    def test_only_completed_units_contribute(self):
        records = [
            {'grade': Decimal('20'), 'status': 'Aprovado'},
            {'grade': Decimal('15'), 'status': 'Equivalência'},
            {'grade': Decimal('8'), 'status': 'Exame 2ª Época'},
            {'grade': None, 'status': 'FALTOU AO EXAME'},
        ]
        self.assertEqual(ranking.calculate(records), (Decimal('17.5'), 2))

    def test_no_grades_is_unknown(self):
        self.assertEqual(ranking.calculate([{'grade': None, 'status': 'Sem classificação publicada'}]), (None, 0))

    def test_pdf_transcription_and_ties(self):
        rosters = [ranking.read_roster(ranking.ROOT / 'data/pautas' / file) for _, _, file in ranking.SOURCES]
        self.assertEqual([len(r) for r in rosters], [48, 48, 49, 48])
        self.assertEqual([r['17654']['grade'] for r in rosters], list(map(Decimal, ['19.5', '19', '19.5', '20'])))
        self.assertEqual(ranking.calculate([r['17654'] for r in rosters]), (Decimal('19.5'), 4))
        self.assertEqual(ranking.calculate([r['16323'] for r in rosters]), (Decimal('19.25'), 4))
        self.assertEqual(ranking.calculate([r['17807'] for r in rosters]), ranking.calculate([r['17872'] for r in rosters]))
        self.assertEqual(rosters[0]['18314']['grade'], Decimal('8'))
        self.assertEqual(ranking.calculate([r['18314'] for r in rosters])[1], 3)
        self.assertEqual(rosters[0]['18486']['status'], 'Equivalência')
        self.assertEqual(ranking.calculate([r['18486'] for r in rosters])[1], 4)
        self.assertNotIn('19410', rosters[0])
        self.assertEqual(rosters[2]['19410']['grade'], Decimal('13'))


if __name__ == '__main__':
    unittest.main()
