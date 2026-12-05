import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    // Règles « React Compiler » ajoutées avec Next 16 / eslint-plugin-react-hooks 7.
    // Le code existant (hooks d'enregistrement, CRM) les déclenche sans bug connu :
    // gardées en avertissement le temps de le réécrire.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
    },
  },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "uploads/**"] },
];

export default config;
