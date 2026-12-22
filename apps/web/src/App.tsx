import "./styles/tokens.css";
import "./styles/controls.css";
import { Title } from "@solidjs/meta";
import { Errored, Loading } from "solid-js";
import { PageError } from "./components/PageError";
import { Router } from "./router";

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <Title>rising.sh / Learn</Title>
          <Errored fallback={<PageError />}>
            <Loading>{props.children}</Loading>
          </Errored>
        </>
      )}
    </Router>
  );
}
