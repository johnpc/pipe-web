@instance-setup
Feature: Choosing a Piped instance
  pipe ships with no server. Until an instance is chosen, Feed and Search show
  the setup screen; Recents, Following and Saved (local data) keep working.

  Scenario: A fresh install asks for an instance on the network tabs
    Given a fresh install of pipe
    Then I see the instance setup screen
    When I open "/search"
    Then I see the instance setup screen
    When I open "/recents"
    Then I see the "Recents" screen
    And I do not see the instance setup screen

  Scenario: Entering an instance unlocks the Feed
    Given a fresh install of pipe
    When I type "http://127.0.0.1:8090" into "Piped API URL"
    And I click "Use this instance"
    Then I see the "Feed" screen
    And I do not see the instance setup screen
    When I reload the page
    Then I see the "Feed" screen

  Scenario: The demo library is one tap away
    Given a fresh install of pipe
    When I click "Try the demo library"
    Then I see the "Feed" screen

  Scenario: Clearing the instance in Settings brings the setup screen back
    Given pipe is set up with the fixture instance
    When I open "/settings"
    And I click "Clear"
    And I open "/"
    Then I see the instance setup screen
