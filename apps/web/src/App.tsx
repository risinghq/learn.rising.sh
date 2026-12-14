import "./styles/index.css";
import { Title } from "@solidjs/meta";
import { Errored, Loading } from "solid-js";
import { Router } from "./router";

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <Title>rising.sh / Learn</Title>
          <Errored
            fallback={<p class="failed">The page could not be loaded.</p>}
          >
            <Loading>{props.children}</Loading>
          </Errored>
        </>
      )}
    </Router>
  );
}
