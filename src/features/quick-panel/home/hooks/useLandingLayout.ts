import { useWindowDimensions } from "react-native";
import {
  LANDING_ARTWORK_BASE_HEIGHT,
  LANDING_ARTWORK_BASE_WIDTH,
} from "../components/LandingQuickPanelArtwork";

const MIN_ARTWORK_WIDTH = 148;
const MAX_ARTWORK_WIDTH = LANDING_ARTWORK_BASE_WIDTH;
const ARTWORK_ASPECT_RATIO =
  LANDING_ARTWORK_BASE_WIDTH / LANDING_ARTWORK_BASE_HEIGHT;
const CHROME_VERTICAL_RESERVE = 360;
const HORIZONTAL_MARGIN_RESERVE = 96;

export function useLandingLayout() {
  const { height, width } = useWindowDimensions();
  const maxWidthFromViewport = Math.max(
    MIN_ARTWORK_WIDTH,
    width - HORIZONTAL_MARGIN_RESERVE,
  );
  const availableArtHeight = Math.max(
    MIN_ARTWORK_WIDTH / ARTWORK_ASPECT_RATIO,
    height - CHROME_VERTICAL_RESERVE,
  );
  const maxWidthFromHeight = availableArtHeight * ARTWORK_ASPECT_RATIO;
  const artworkWidth = Math.round(
    Math.min(MAX_ARTWORK_WIDTH, maxWidthFromViewport, maxWidthFromHeight),
  );

  return { artworkWidth };
}
