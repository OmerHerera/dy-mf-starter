import styled from "styled-components";

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 48px 16px;
  background: #f7f9fc;
  font-family: "Helvetica Neue", Arial, sans-serif;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 2.5rem;
  font-weight: 700;
  color: #6abcf5;
  text-align: center;
`;

const Cards = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
  width: 100%;
  max-width: 960px;
`;

const Card = styled.div`
  flex: 1 1 260px;
  max-width: 320px;
  background: #ffffff;
  border: 1px solid #e6e8ec;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 12px 30px rgba(17, 24, 39, 0.08);
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 36px rgba(17, 24, 39, 0.12);
  }
`;

const CardTitle = styled.h2`
  margin: 0 0 12px;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2933;
`;

const CardBody = styled.p`
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.5;
  color: #495057;
`;

const MockComponentStyled = () => {
  return (
    <Page>
      <Title>Welcome to {{projectName}} Using styled-components</Title>
      <Cards>
        <Card>
          <CardTitle>Card One</CardTitle>
          <CardBody>
            Use this space to describe the first feature or call-to-action.
          </CardBody>
        </Card>
        <Card>
          <CardTitle>Card Two</CardTitle>
          <CardBody>
            Use this space to describe the second feature or call-to-action.
          </CardBody>
        </Card>
      </Cards>
    </Page>
  );
};

export default MockComponentStyled;
