@fallback-instance
Feature: Falling back to a second Piped instance
  The primary instance is a loopback port nothing listens on (every request is
  refused at once) and the fallback is the fixture backend, so nothing here waits
  on a timeout: the feed, search and playback all come through the fallback.

  Scenario: Feed, search and playback work through the fallback when the primary is down
    Given pipe points at a dead instance with the fixture as fallback
    And I follow the fixture channel
    Then I see "Survive 30 Days Chained To A Stranger"
    When I open "/search"
    And I type "beast" into "Search"
    Then I see "Guess What Age Punched You"
    When I play the first row
    Then the player phase becomes "playing"
