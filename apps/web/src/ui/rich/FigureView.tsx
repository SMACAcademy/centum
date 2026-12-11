import type { Figure } from '@centum/content-schema/lite';
import { ChargeFigure } from './ChargeFigure';
import { CircuitFigure } from './CircuitFigure';
import { CurveFigure } from './CurveFigure';
import { GraphFigure } from './GraphFigure';
import { LevelsFigure } from './LevelsFigure';
import { OpticsFigure } from './OpticsFigure';

/**
 * A question or lesson figure, drawn by the component for its kind: a graph, a circuit, an optics diagram, point
 * charges, an energy-level diagram or a curve graph.
 */
export function FigureView({ figure }: { figure: Figure }) {
  switch (figure.type) {
    case 'graph':
      return <GraphFigure figure={figure} />;
    case 'circuit':
      return <CircuitFigure figure={figure} />;
    case 'optics':
      return <OpticsFigure figure={figure} />;
    case 'charges':
      return <ChargeFigure figure={figure} />;
    case 'levels':
      return <LevelsFigure figure={figure} />;
    case 'curve':
      return <CurveFigure figure={figure} />;
    default:
      return null;
  }
}
