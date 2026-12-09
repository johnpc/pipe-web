@saved
Feature: Save for later

  Scenario: Empty saved state
    Given a fresh install of pipe
    When I open "/saved"
    Then I see "Nothing saved yet"

  Scenario: Saving from the detail page shows up under Saved
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY"
    And I click "Save for later"
    Then the button "Saved" is pressed
    When I open "/saved"
    Then I see "Guess What Age Punched You"
