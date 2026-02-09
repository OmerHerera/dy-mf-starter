import "./MockComponentSCSS.scss";

const MockComponentSCSS = () => {
  return (
    <div className="mock-scss__page">
      <h1 className="mock-scss__title">Welcome to {{projectName}} Using Sass/SCSS</h1>
      <div className="mock-scss__cards">
        <div className="mock-scss__card">
          <h2 className="mock-scss__card-title">Card One</h2>
          <p className="mock-scss__card-body">
            Use this space to describe the first feature or call-to-action.
          </p>
        </div>
        <div className="mock-scss__card">
          <h2 className="mock-scss__card-title">Card Two</h2>
          <p className="mock-scss__card-body">
            Use this space to describe the second feature or call-to-action.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MockComponentSCSS;
