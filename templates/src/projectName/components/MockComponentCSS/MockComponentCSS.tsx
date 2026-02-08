import "./MockComponentCSS.css";

const MockComponentCSS = () => {
  return (
    <div className="mock-css__page">
      <h1 className="mock-css__title">Welcome to {{ projectName }}</h1>
      <div className="mock-css__cards">
        <div className="mock-css__card">
          <h2 className="mock-css__card-title">Card One</h2>
          <p className="mock-css__card-body">
            Use this space to describe the first feature or call-to-action.
          </p>
        </div>
        <div className="mock-css__card">
          <h2 className="mock-css__card-title">Card Two</h2>
          <p className="mock-css__card-body">
            Use this space to describe the second feature or call-to-action.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MockComponentCSS;
