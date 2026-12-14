export { Page };

import { ClientOnly } from "vike-solid/ClientOnly";
import { Config } from "vike-solid/Config";
import image from "../../assets/logo-new.svg";
import { Counter } from "../../components/Counter";
import ClientOnlyComponent from "./ClientOnlyComponent";

function Page() {
  return (
    <>
      <Config image={image} />
      <h1>My Vike + Solid App</h1>
      This page is:
      <ul>
        <li>Rendered to HTML.</li>
        <li>
          Interactive. <Counter />
        </li>

        <ClientOnly fallback={<li>Loading client-only component...</li>}>
          <ClientOnlyComponent />
          <div>This is a test</div>
        </ClientOnly>
      </ul>
    </>
  );
}
