import "./styles/index.css";
import { Title } from "@solidjs/meta";
import { Errored, Loading } from "solid-js";
import { Router } from "./router";
import { catalog } from "./words";

/** The site's root. Each page sets its own title, language and reader context. */
export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <Title>rising</Title>
          <Errored fallback={<p class="failed">{catalog.failed}</p>}>
            <Loading>{props.children}</Loading>
          </Errored>
        </>
      )}
    </Router>
  );
}
