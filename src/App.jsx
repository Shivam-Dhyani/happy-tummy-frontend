import "./App.css";
import HappyTummyApp from "./components/HappyTummy";
import useKeyboardViewport from "./utils/useKeyboardViewport";

function App() {
  useKeyboardViewport();
  return (
    <>
      <HappyTummyApp />
    </>
  );
}

export default App;

